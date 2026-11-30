#!/usr/bin/env node
/**
 * Generate the two full-bleed derivatives used by the invitation:
 *
 *   thumbs/portrait/<path>.webp  — 9:16 centre crop, native resolution (never
 *                                  upscaled). Same framing the browser shows
 *                                  today when a landscape photo is drawn with
 *                                  `object-fit: cover` into a portrait frame,
 *                                  but every visible pixel is used.
 *   thumbs/2100/<path>.webp      — full width up to 2100px, for templates that
 *                                  pan the crop window at runtime (pre-cropping
 *                                  those would change the composition).
 *
 * Kept out of `thumbWidthsForPath()` on purpose: these paths are only served
 * for objects this script has processed. A missing object renders blank (the
 * template <img>s have no onError fallback), so always `--verify` the exact
 * profile before enabling it.
 *
 * Usage (from the repo root, generation is local — no server load):
 *   node --env-file=.env.local.prod scripts/portrait-crops.mjs --slug=alan-melva --dry-run
 *   node --env-file=.env.local.prod scripts/portrait-crops.mjs --slug=alan-melva
 *   node --env-file=.env.local.prod scripts/portrait-crops.mjs --slug=alan-melva --verify
 *
 * Flags: --slug=<slug> | --all, --dry-run, --verify, --limit=N, --concurrency=N
 */
import { createClient } from "@supabase/supabase-js"
import sharp from "sharp"

const BUCKET = "media"
const THUMB_PREFIX = "thumbs"
const PORTRAIT_PREFIX = `${THUMB_PREFIX}/portrait`
const COVER_FULL_WIDTH = 2100
const PORTRAIT_ASPECT = 9 / 16
const PORTRAIT_MAX_WIDTH = 1200
const PORTRAIT_QUALITY = 78
const COVER_QUALITY = 78
const NON_DERIVABLE_EXT = /\.(svg|gif|heic|heif|mp3|wav|ogg|m4a|aac)$/i

const args = process.argv.slice(2)
const dryRun = args.includes("--dry-run")
const verifyOnly = args.includes("--verify")
const allProfiles = args.includes("--all")
const slugArg = args.find((a) => a.startsWith("--slug="))
const slug = slugArg ? slugArg.split("=")[1] : null
const limitArg = args.find((a) => a.startsWith("--limit="))
const limit = limitArg ? Math.max(0, parseInt(limitArg.split("=")[1], 10) || 0) : 0
const concurrencyArg = args.find((a) => a.startsWith("--concurrency="))
const concurrency = concurrencyArg
  ? Math.min(8, Math.max(1, parseInt(concurrencyArg.split("=")[1], 10) || 3))
  : 3

if (!slug && !allProfiles) {
  console.error("Pass --slug=<slug> or --all")
  process.exit(1)
}

const url = process.env.NEXT_PUBLIC_SUPABASE_URL
const key = process.env.SUPABASE_SERVICE_ROLE_KEY
if (!url || !key) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY (use --env-file)")
  process.exit(1)
}

const supabase = createClient(url, key, { auth: { persistSession: false } })

// Mirrors src/lib/storageUrl.ts — a derivative only exists for what
// `thumbWidthsForPath()` would derive.
function derivablePath(u) {
  if (typeof u !== "string" || !u.includes("/media/")) return null
  const path = u.slice(u.indexOf("/media/") + 7).split("?")[0]
  if (!path) return null
  if (path.startsWith(`${THUMB_PREFIX}/`)) return null
  if (path.startsWith("template-media/og/")) return null
  if (NON_DERIVABLE_EXT.test(path)) return null
  if (!/\.(jpe?g|png|webp|avif|bmp|tiff?)$/i.test(path)) return null
  return path
}

const withoutExt = (path) => path.replace(/\.[^./]+$/, "")
const portraitPath = (path) => `${PORTRAIT_PREFIX}/${withoutExt(path)}.webp`
const coverFullPath = (path) => `${THUMB_PREFIX}/${COVER_FULL_WIDTH}/${withoutExt(path)}.webp`

function urlsOf(value) {
  const out = []
  const walk = (v) => {
    if (typeof v === "string") {
      const t = v.trim()
      if (!t) return
      if (t.startsWith("[") || t.startsWith("{")) {
        try {
          walk(JSON.parse(t))
        } catch {
          out.push(t)
        }
        return
      }
      out.push(t)
      return
    }
    if (Array.isArray(v)) return v.forEach(walk)
    if (v && typeof v === "object") return Object.values(v).forEach(walk)
  }
  walk(value)
  return out
}

async function loadProfiles() {
  let query = supabase
    .from("wedding_profiles")
    .select("id, slug, groom_photo_url, bride_photo_url, cover_photos")
  if (slug) query = query.ilike("slug", slug)
  const { data, error } = await query
  if (error) throw error
  if (!data?.length) throw new Error(`No profile found for ${slug || "--all"}`)
  return limit ? data.slice(0, limit) : data
}

// Which derivatives each media URL of a profile needs.
function planFor(profile) {
  const jobs = new Map() // original path -> { portrait, coverFull }
  const add = (u, { portrait = true, coverFull = false } = {}) => {
    const path = derivablePath(u)
    if (!path) return
    const job = jobs.get(path) || { path, portrait: false, coverFull: false }
    job.portrait ||= portrait
    job.coverFull ||= coverFull
    jobs.set(path, job)
  }
  urlsOf(profile.groom_photo_url).forEach((u) => add(u))
  urlsOf(profile.bride_photo_url).forEach((u) => add(u))
  urlsOf(profile.cover_photos).forEach((u) => add(u, { coverFull: true }))
  return [...jobs.values()]
}

async function objectExists(path) {
  // list() on the exact parent with a name filter is one cheap request.
  const dir = path.slice(0, path.lastIndexOf("/"))
  const name = path.slice(path.lastIndexOf("/") + 1)
  const { data, error } = await supabase.storage.from(BUCKET).list(dir, { search: name, limit: 100 })
  if (error) throw error
  return (data || []).some((o) => o.name === name)
}

async function download(path) {
  const { data, error } = await supabase.storage.from(BUCKET).download(path)
  if (error) throw error
  if (!data) throw new Error("empty download")
  return Buffer.from(await data.arrayBuffer())
}

async function upload(path, buffer) {
  const { error } = await supabase.storage.from(BUCKET).upload(
    path,
    new Blob([new Uint8Array(buffer)], { type: "image/webp" }),
    { upsert: false, contentType: "image/webp", cacheControl: "31536000" }
  )
  if (error && !/already exists|duplicate/i.test(error.message)) throw error
  return !error
}

// 9:16 centre crop at native resolution. Centre == exactly the window the
// browser shows today for a landscape photo in a portrait frame, so the
// composition is unchanged; it just stops discarding 55-70% of the pixels.
async function portraitCrop(input) {
  const meta = await sharp(input).metadata()
  let w = meta.width || 0
  let h = meta.height || 0
  if (!w || !h) throw new Error("no dimensions")
  if ((meta.orientation || 1) >= 5) [w, h] = [h, w]
  let cw = Math.min(w, Math.floor(h * PORTRAIT_ASPECT))
  let ch = Math.min(h, Math.round(cw / PORTRAIT_ASPECT))
  cw = Math.max(1, Math.min(cw, w))
  ch = Math.max(1, Math.min(ch, h))
  const left = Math.max(0, Math.floor((w - cw) / 2))
  const top = Math.max(0, Math.floor((h - ch) / 2))
  const out = await sharp(input)
    .rotate()
    .extract({ left, top, width: cw, height: ch })
    .resize({ width: PORTRAIT_MAX_WIDTH, withoutEnlargement: true })
    .webp({ quality: PORTRAIT_QUALITY, effort: 5 })
    .toBuffer()
  return { buffer: out, crop: `${cw}x${ch}` }
}

async function coverFull(input) {
  const out = await sharp(input)
    .rotate()
    .resize({ width: COVER_FULL_WIDTH, withoutEnlargement: true })
    .webp({ quality: COVER_QUALITY, effort: 4 })
    .toBuffer()
  return { buffer: out }
}

async function main() {
  console.log(`[portrait-crops] ${url} slug=${slug || "--all"} dryRun=${dryRun} verify=${verifyOnly}`)
  const profiles = await loadProfiles()
  const jobs = profiles.flatMap((p) => planFor(p).map((j) => ({ ...j, slug: p.slug })))
  const deduped = [...new Map(jobs.map((j) => [j.path, j])).values()]
  console.log(`[portrait-crops] ${profiles.length} profile(s), ${deduped.length} source image(s)`)

  if (verifyOnly) {
    const missing = []
    for (const job of deduped) {
      if (job.portrait && !(await objectExists(portraitPath(job.path)))) {
        missing.push(`portrait ${job.path}`)
      }
      if (job.coverFull && !(await objectExists(coverFullPath(job.path)))) {
        missing.push(`2100 ${job.path}`)
      }
    }
    if (missing.length) {
      for (const m of missing.slice(0, 40)) console.log(`MISSING ${m}`)
      console.error(`[portrait-crops] verify FAILED: ${missing.length} derivative(s) missing`)
      process.exit(1)
    }
    console.log("[portrait-crops] verify OK")
    return
  }

  if (dryRun) {
    for (const job of deduped) {
      console.log(`would generate ${job.portrait ? "portrait " : ""}${job.coverFull ? "2100 " : ""}<- ${job.path}`)
    }
    return
  }

  let done = 0
  let failed = 0
  let written = 0
  let bytes = 0

  const queue = [...deduped]
  const workers = Array.from({ length: concurrency }, async () => {
    for (;;) {
      const job = queue.shift()
      if (!job) return
      try {
        const needs = []
        if (job.portrait && !(await objectExists(portraitPath(job.path)))) needs.push("portrait")
        if (job.coverFull && !(await objectExists(coverFullPath(job.path)))) needs.push("2100")
        if (!needs.length) {
          done++
          continue
        }
        const input = await download(job.path)
        if (needs.includes("portrait")) {
          const { buffer, crop } = await portraitCrop(input)
          if (await upload(portraitPath(job.path), buffer)) {
            written++
            bytes += buffer.length
            console.log(`[portrait-crops] portrait ${crop} ${(buffer.length / 1024) | 0}KB <- ${job.path}`)
          }
        }
        if (needs.includes("2100")) {
          const { buffer } = await coverFull(input)
          if (await upload(coverFullPath(job.path), buffer)) {
            written++
            bytes += buffer.length
            console.log(`[portrait-crops] 2100 ${(buffer.length / 1024) | 0}KB <- ${job.path}`)
          }
        }
        done++
      } catch (err) {
        failed++
        console.error(`[portrait-crops] FAILED ${job.path}:`, err instanceof Error ? err.message : err)
      }
    }
  })
  await Promise.all(workers)
  console.log(`[portrait-crops] done: ${done} source image(s), ${written} derivative(s), ${(bytes / 1024 / 1024).toFixed(1)} MB, ${failed} failed`)
  if (failed) process.exit(1)
}

main().catch((err) => {
  console.error("[portrait-crops] fatal:", err instanceof Error ? err.message : err)
  process.exit(1)
})
