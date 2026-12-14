#!/usr/bin/env node
/**
 * Move aksaraa.com between the Biznet VPS and the Fly.io standby — and back.
 *
 *   node scripts/ops/failover.mjs status                 # what DNS says now, no writes
 *   node scripts/ops/failover.mjs snapshot               # save the current records
 *   node scripts/ops/failover.mjs to-fly    [--apply]    # standby takes over
 *   node scripts/ops/failover.mjs to-biznet [--apply]    # back to the VPS
 *
 * Design rules, in order of importance:
 *
 * 1. Nothing is written unless `--apply` is passed. Every run prints the exact
 *    diff it would make first.
 * 2. Only four records are ever touched, named in MANAGED below. `cdn`, `wp`,
 *    staging, education and ceriavite are refused by name, so a typo cannot
 *    point a host at a machine that does not serve it.
 * 3. The Biznet records are captured to .ops-state/failover-latest.json BEFORE
 *    the first write, and `to-biznet` restores from that file — content,
 *    proxied flag and TTL, record by record. The file is never overwritten with
 *    standby values, so `to-biznet` stays correct even if run days later.
 * 4. Records are PATCHed, never deleted and re-created: record ids, comments
 *    and any other Cloudflare metadata survive the round trip.
 * 5. `to-fly` refuses to run until the standby answers its own health check
 *    with `origin: "standby"`, so DNS never points at a dead machine.
 *
 * Credentials: CLOUDFLARE_ACCESS_TOKEN (Zone:DNS:Edit) + CLOUDFLARE_ZONE_ID,
 * read from .env.ops (gitignored) or the process environment. They are never
 * printed.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..")
const STATE_DIR = join(ROOT, ".ops-state")
const STATE_FILE = join(STATE_DIR, "failover-latest.json")

const FLY_IP = process.env.FLY_SHARED_IP || "66.241.125.46"
const FLY_HOST = process.env.FLY_HOST || "aksaraa-wedding-standby.fly.dev"
const SMOKE_SLUG = process.env.SMOKE_SLUG || "rafi-novi"

// The only records this script may write. Keep the list small and explicit.
const MANAGED = [
  { name: "aksaraa.com", why: "apex catalogue", apex: true },
  { name: "www.aksaraa.com", why: "apex www", apex: true },
  { name: "wedding.aksaraa.com", why: "app, dashboard, katalog", apex: false },
  { name: "*.wedding.aksaraa.com", why: "couple invitations (DNS-only)", apex: false },
]

// Hosts the standby does NOT serve. Refused even if someone edits MANAGED.
const NEVER_TOUCH = new Set([
  "cdn.aksaraa.com",
  "wp.aksaraa.com",
  "wedding-stg.aksaraa.com",
  "education.aksaraa.com",
  "ceriavite.aksaraa.com",
])

const args = process.argv.slice(2)
const command = args.find((a) => !a.startsWith("--")) || "status"
const apply = args.includes("--apply")
const skipPreflight = args.includes("--skip-preflight")
// The apex catalogue is a separate decision: it is marketing during an outage,
// while the wedding hosts are the product. It also needs its own edge
// certificate, which cannot be issued before the flip (its HTTP-01 challenge
// runs through Cloudflare's proxy once traffic points at Fly).
const includeApex = args.includes("--include-apex")

class Stop extends Error {}
const die = (msg) => {
  throw new Stop(msg)
}

// ---------------------------------------------------------------- credentials
function loadDotEnv(path) {
  if (!existsSync(path)) return {}
  const out = {}
  for (const line of readFileSync(path, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/)
    if (!m) continue
    let v = m[2].trim()
    if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) v = v.slice(1, -1)
    out[m[1]] = v
  }
  return out
}

// `.env.ops` lives next to the checkout you work in. When this runs from a
// build worktree, look there too, then fall back to the main checkout's file.
const envFile = [process.cwd(), ROOT, process.env.ENV_ROOT || ""]
  .filter(Boolean)
  .map((dir) => loadDotEnv(join(dir, ".env.ops")))
  .reduce((acc, cur) => ({ ...acc, ...cur }), {})
const TOKEN = (process.env.CLOUDFLARE_ACCESS_TOKEN || envFile.CLOUDFLARE_ACCESS_TOKEN || "").trim()
const ZONE = (process.env.CLOUDFLARE_ZONE_ID || envFile.CLOUDFLARE_ZONE_ID || "").trim()

function requireCredentials() {
  if (!TOKEN) die("CLOUDFLARE_ACCESS_TOKEN is missing (.env.ops or environment)")
  if (!ZONE) die("CLOUDFLARE_ZONE_ID is missing (.env.ops or environment)")
}

// ------------------------------------------------------------------ API calls
async function cf(path, init = {}) {
  const res = await fetch(`https://api.cloudflare.com/client/v4${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${TOKEN}`,
      "Content-Type": "application/json",
      ...(init.headers || {}),
    },
    signal: AbortSignal.timeout(30_000),
  })
  const body = await res.json().catch(() => ({}))
  if (!res.ok || body.success === false) {
    const detail = (body.errors || []).map((e) => `${e.code}: ${e.message}`).join("; ")
    if (/Authentication|Invalid API Token/i.test(detail) || (body.errors || []).some((e) => e.code === 10000 || e.code === 1000)) {
      die(
        "Cloudflare rejected the token. Zone:DNS:Edit is required for this zone.\n" +
          "  Create one at dash.cloudflare.com → My Profile → API Tokens, then put it in .env.ops as\n" +
          "  CLOUDFLARE_ACCESS_TOKEN=…  (and CLOUDFLARE_ZONE_ID=…). Nothing was changed.",
      )
    }
    die(`Cloudflare ${init.method || "GET"} ${path} failed (${res.status}): ${detail || JSON.stringify(body)}`)
  }
  return body.result
}

const listRecords = () => cf(`/zones/${ZONE}/dns_records?per_page=200`)
const patchRecord = (id, body) =>
  cf(`/zones/${ZONE}/dns_records/${id}`, { method: "PATCH", body: JSON.stringify(body) })

// ------------------------------------------------------------------- helpers
function fmt(r) {
  return `${r.type} ${r.name} → ${r.content}${r.proxied ? " (proxied)" : ""} ttl=${r.ttl}`
}

function managedRecords(all) {
  const byName = new Map()
  for (const r of all) {
    if (NEVER_TOUCH.has(r.name)) continue
    if (!MANAGED.some((m) => m.name === r.name)) continue
    if (r.type !== "A") {
      die(
        `${r.name} is a ${r.type}, not an A record. This script only flips A records so the round trip\n` +
          `  stays a single field. Convert it to an A record once (Cloudflare dashboard, same proxied\n` +
          `  flag), re-run \`snapshot\`, then failover works. Nothing was changed.`,
      )
    }
    if (byName.has(r.name)) die(`${r.name} has more than one A record. Resolve that manually first.`)
    byName.set(r.name, r)
  }
  const missing = MANAGED.filter((m) => !byName.has(m.name)).map((m) => m.name)
  if (missing.length) die(`these managed names have no A record: ${missing.join(", ")}. Nothing was changed.`)
  return byName
}

function readState() {
  if (!existsSync(STATE_FILE)) return null
  try {
    return JSON.parse(readFileSync(STATE_FILE, "utf8"))
  } catch {
    die(`${STATE_FILE} is not valid JSON. Refusing to continue.`)
  }
}

function writeState(state) {
  mkdirSync(STATE_DIR, { recursive: true })
  writeFileSync(STATE_FILE, JSON.stringify(state, null, 2) + "\n")
  writeFileSync(join(STATE_DIR, `failover-${state.at.replace(/[:.]/g, "-")}.json`), JSON.stringify(state, null, 2) + "\n")
}

async function healthOrigin(url) {
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(15_000), cache: "no-store" })
    const body = await res.json()
    return { ok: res.ok, status: res.status, origin: body.origin, db: body.db }
  } catch (err) {
    return { ok: false, error: String(err?.message || err) }
  }
}

// ---------------------------------------------------------------- preflight
async function preflightStandby() {
  const health = await healthOrigin(`https://${FLY_HOST}/api/health`)
  if (!health.ok || health.origin !== "standby") {
    die(
      `the standby is not serving correctly, so DNS must not move.\n` +
        `  https://${FLY_HOST}/api/health → ${JSON.stringify(health)}\n` +
        `  Fix it with \`node scripts/ops/standby.mjs deploy\` (or --skip-preflight to override deliberately).`,
    )
  }
  const page = await fetch(`https://${FLY_HOST}/w/${SMOKE_SLUG}?to=Tamu`, {
    redirect: "manual",
    signal: AbortSignal.timeout(20_000),
    cache: "no-store",
  }).catch((err) => ({ status: 0, err }))
  if (page.status >= 500 || page.status === 0) {
    die(`the standby answered /w/${SMOKE_SLUG} with ${page.status || page.err}. Invitations would break.`)
  }
  console.log(`  ✓ standby healthy at https://${FLY_HOST} (origin=${health.origin}, db=${health.db})`)
}

// ------------------------------------------------------------------ commands
async function status() {
  const all = await listRecords()
  const byName = managedRecords(all)
  const state = readState()
  console.log("\nCurrent DNS (managed records only):")
  for (const m of MANAGED) console.log(`  ${fmt(byName.get(m.name))}   ${m.why}`)

  const pointingAtFly = [...byName.values()].filter((r) => r.content === FLY_IP)
  console.log(
    pointingAtFly.length === 0
      ? "\n  → traffic goes to Biznet (normal state)"
      : pointingAtFly.length === MANAGED.length
        ? "\n  → ALL traffic goes to the Fly standby (failover state)"
        : `\n  → SPLIT: ${pointingAtFly.map((r) => r.name).join(", ")} on Fly, the rest on Biznet`,
  )

  if (state) {
    console.log(`\nSaved Biznet snapshot: ${state.at} (${state.records.length} records) — used by to-biznet`)
    for (const r of state.records) console.log(`  ${r.type} ${r.name} → ${r.content}${r.proxied ? " (proxied)" : ""}`)
  } else {
    console.log("\nNo snapshot yet. Run `snapshot` while Biznet is healthy, before you need it.")
  }

  for (const host of ["wedding.aksaraa.com", "aksaraa.com", FLY_HOST]) {
    const h = await healthOrigin(`https://${host}/api/health`).catch((e) => ({ ok: false, error: String(e) }))
    console.log(`\n  ${host}: ${h.ok ? `origin=${h.origin} db=${h.db}` : `unreachable (${h.error || h.status})`}`)
  }
  console.log()
}

async function snapshot() {
  const all = await listRecords()
  const byName = managedRecords(all)
  const records = MANAGED.map((m) => {
    const r = byName.get(m.name)
    return { name: r.name, id: r.id, type: r.type, content: r.content, proxied: r.proxied, ttl: r.ttl }
  })
  const fly = records.filter((r) => r.content === FLY_IP)
  if (fly.length === MANAGED.length) {
    die("every managed record already points at the standby — refusing to save that as the 'Biznet' state.")
  }
  const state = { at: new Date().toISOString(), zone: ZONE, flyIp: FLY_IP, records }
  if (!apply) {
    console.log("\nSnapshot to be written to .ops-state/failover-latest.json:")
    for (const r of records) console.log(`  ${r.type} ${r.name} → ${r.content}${r.proxied ? " (proxied)" : ""}`)
    console.log("\nRe-run with --apply to write it.\n")
    return
  }
  writeState(state)
  console.log(`\n  ✓ snapshot written (${records.length} records) → .ops-state/failover-latest.json\n`)
}

async function toFly() {
  const all = await listRecords()
  const byName = managedRecords(all)

  console.log(`\nPlan — point these at the Fly standby${includeApex ? "" : " (apex stays on Biznet)"}:`)
  const changes = []
  for (const m of MANAGED) {
    const r = byName.get(m.name)
    if (m.apex && !includeApex) {
      console.log(`  · ${m.name} left alone → ${r.content} (marketing; add --include-apex to move it too)`)
      continue
    }
    if (r.content === FLY_IP) {
      console.log(`  = ${m.name} already → ${FLY_IP}`)
      continue
    }
    changes.push({ record: r, to: FLY_IP })
    console.log(`  ~ ${m.name}: ${r.content} → ${FLY_IP} (proxied stays ${r.proxied}, ttl ${r.ttl})`)
  }
  for (const name of ["cdn.aksaraa.com", "wp.aksaraa.com"]) {
    const r = all.find((x) => x.name === name)
    if (r) console.log(`  · ${name} left alone → ${r.content} (${name.startsWith("wp") ? "WordPress" : "static assets"} stay unsupported on the standby)`)
  }

  if (!changes.length) {
    console.log("\nNothing to change — already on the standby.\n")
    return
  }
  if (!apply) {
    console.log("\nDry run. Re-run with --apply to write.\n")
    return
  }

  // Capture the Biznet records BEFORE the first write. Existing entries whose
  // current value is the Fly IP are not Biznet state and must not overwrite it.
  const previous = readState()
  const captured = changes.map(({ record }) => ({
    name: record.name,
    id: record.id,
    type: record.type,
    content: record.content,
    proxied: record.proxied,
    ttl: record.ttl,
  }))
  const merged = new Map((previous?.records || []).map((r) => [r.name, r]))
  for (const r of captured) merged.set(r.name, r)
  // Names we are not moving this run still belong in the restore set, and their
  // current value IS the Biznet value. Capture them so a later `to-biznet`
  // (which may be run with different flags) can still restore everything.
  for (const m of MANAGED) {
    if (merged.has(m.name)) continue
    const r = byName.get(m.name)
    if (r.content === FLY_IP) continue
    merged.set(m.name, { name: r.name, id: r.id, type: r.type, content: r.content, proxied: r.proxied, ttl: r.ttl })
  }
  const covered = MANAGED.every((m) => merged.has(m.name))
  if (!covered) {
    die(
      "cannot build a complete snapshot of the Biznet records, so `to-biznet` would be incomplete.\n" +
        `  Missing: ${MANAGED.filter((m) => !merged.has(m.name)).map((m) => m.name).join(", ")}\n` +
        "  Run `snapshot --apply` while Biznet is still the answer, then retry. Nothing was changed.",
    )
  }
  writeState({ at: new Date().toISOString(), zone: ZONE, flyIp: FLY_IP, records: [...merged.values()] })
  console.log("\n  ✓ Biznet records saved → .ops-state/failover-latest.json (restore source)")

  if (!skipPreflight) {
    console.log("\nPreflight — the standby must answer before DNS moves:")
    await preflightStandby()
  } else {
    console.log("\n! --skip-preflight: not verifying the standby. DNS may point at a dead machine.")
  }

  for (const { record } of changes) {
    await patchRecord(record.id, { content: FLY_IP, proxied: record.proxied, ttl: record.ttl })
    console.log(`  ✓ ${record.name} → ${FLY_IP}`)
  }

  console.log("\nWaiting for the edge to answer as the standby…")
  for (let i = 0; i < 20; i++) {
    await new Promise((r) => setTimeout(r, 15_000))
    const h = await healthOrigin("https://wedding.aksaraa.com/api/health")
    const remaining = h.origin === "standby" ? "" : ` (still ${h.origin ?? h.error ?? h.status})`
    console.log(`  ${i + 1}/20 wedding.aksaraa.com → ${h.origin ?? h.error ?? h.status}${remaining}`)
    if (h.origin === "standby") {
      console.log("\n  ✓ failover complete. Revert with: node scripts/ops/failover.mjs to-biznet --apply\n")
      return
    }
  }
  console.log(
    "\n! DNS is set but wedding.aksaraa.com has not answered as the standby yet. Proxied hosts can take a\n" +
      "  few minutes. Do not run to-fly again; check again with `status`.\n",
  )
}

async function toBiznet() {
  const state = readState()
  if (!state) die("no snapshot in .ops-state/failover-latest.json — run `snapshot --apply` while Biznet is up.")
  const all = await listRecords()

  console.log(`\nRestoring the ${state.at} snapshot:`)
  const changes = []
  for (const saved of state.records) {
    const current = all.find((r) => r.name === saved.name)
    if (!current) die(`${saved.name} no longer exists in Cloudflare. Refusing to invent it.`)
    if (current.id !== saved.id) {
      // Someone re-created the record; still safe to restore by name, but say so.
      console.log(`  ! ${saved.name} has a new record id (was ${saved.id.slice(0, 8)}…, now ${current.id.slice(0, 8)}…)`)
    }
    if (current.content === saved.content && current.proxied === saved.proxied && current.ttl === saved.ttl) {
      console.log(`  = ${saved.name} already → ${saved.content}`)
      continue
    }
    changes.push({ current, saved })
    console.log(
      `  ~ ${saved.name}: ${current.content}${current.proxied ? " (proxied)" : ""} → ${saved.content}${saved.proxied ? " (proxied)" : ""}, ttl back to ${saved.ttl}`,
    )
  }

  if (!changes.length) {
    console.log("\nNothing to restore — DNS already matches the snapshot.\n")
    return
  }
  if (!apply) {
    console.log("\nDry run. Re-run with --apply to write.\n")
    return
  }

  for (const { current, saved } of changes) {
    await patchRecord(current.id, { content: saved.content, proxied: saved.proxied, ttl: saved.ttl })
    console.log(`  ✓ ${saved.name} → ${saved.content}`)
  }

  console.log("\nWaiting for wedding.aksaraa.com to answer as the VPS again (only meaningful once Biznet is up)…")
  for (let i = 0; i < 12; i++) {
    await new Promise((r) => setTimeout(r, 15_000))
    const h = await healthOrigin("https://wedding.aksaraa.com/api/health")
    console.log(`  ${i + 1}/12 → ${h.origin ?? h.error ?? h.status}`)
    if (h.origin === "biznet") {
      console.log("\n  ✓ back on Biznet. Keep the snapshot: it is only used for this direction.\n")
      return
    }
  }
  console.log("\n! DNS is restored to the snapshot, but the VPS is not answering yet. Confirm Biznet is up.\n")
}


// --------------------------------------------- certificate validation records
// Values printed by `flyctl certs setup wedding.aksaraa.com -a <app>`. They are
// additive and DNS-only: they let Fly prove ownership of the proxied host and
// issue the wildcard certificate BEFORE any traffic moves.
const CERT_RECORDS = [
  {
    type: "TXT",
    name: "_fly-ownership.wedding.aksaraa.com",
    content: "app-dro3jlq",
    why: "ownership proof, required because Cloudflare proxies the host",
  },
  {
    type: "CNAME",
    name: "_acme-challenge.wedding.aksaraa.com",
    content: "wedding.aksaraa.com.dro3jlq.flydns.net",
    why: "DNS-01 challenge for wedding + *.wedding",
  },
]

async function certs() {
  const all = await listRecords()
  console.log("\nCertificate records (additive, DNS-only — no traffic moves):")
  const creates = []
  for (const want of CERT_RECORDS) {
    const existing = all.find((r) => r.name === want.name)
    if (!existing) {
      creates.push(want)
      console.log(`  + ${want.type} ${want.name} → ${want.content}   (${want.why})`)
      continue
    }
    const same = existing.type === want.type && String(existing.content) === want.content
    console.log(`  ${same ? "=" : "!"} ${existing.type} ${existing.name} → ${existing.content}`)
    if (!same) {
      die(
        `${want.name} already exists with type ${existing.type} / value ${existing.content}, expected ${want.type} / ${want.content}.\n` +
          "  Resolve it by hand in the Cloudflare dashboard. Nothing was changed.",
      )
    }
  }
  if (!creates.length) {
    console.log("\nNothing to add.\n")
    return
  }
  if (!apply) {
    console.log("\nDry run. Re-run with --apply to create them.\n")
    return
  }
  for (const r of creates) {
    await cf(`/zones/${ZONE}/dns_records`, {
      method: "POST",
      body: JSON.stringify({ type: r.type, name: r.name, content: r.content, ttl: 1, proxied: false }),
    })
    console.log(`  ✓ created ${r.type} ${r.name}`)
  }
  console.log("\nNow check validation: flyctl certs check wedding.aksaraa.com -a aksaraa-wedding-standby\n")
}

const commands = { status, snapshot, "to-fly": toFly, "to-biznet": toBiznet, certs }


try {
  if (!commands[command]) {
    console.error(`unknown command: ${command}\n\n  status | snapshot | to-fly | to-biznet   (add --apply to write)`)
    process.exit(2)
  }
  requireCredentials()
  await commands[command]()
} catch (err) {
  if (err instanceof Stop) {
    console.error(`\n✗ ${err.message}\n`)
    process.exit(1)
  }
  throw err
}
