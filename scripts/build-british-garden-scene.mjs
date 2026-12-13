#!/usr/bin/env node
/**
 * Split the British Garden welcome scene into a clean paper base plus the
 * individual plant ornaments that sit on it (trees, branches, willows, lilies,
 * foreground grass), so the hero can animate each ornament independently with
 * the reference's cover-ornament behaviour.
 *
 * Plants are keyed by saturation/value, the paper behind them is inpainted, and
 * each ornament region keeps the original pixels (and its own alpha). At rest
 * base + ornaments reconstruct the art; only the entrance moves them.
 *
 * Run: node scripts/build-british-garden-scene.mjs
 */
import fs from "node:fs"
import path from "node:path"
import sharp from "sharp"

const ROOT = path.resolve(import.meta.dirname, "..")
const DIR = path.join(ROOT, "public/templates/british-garden")
const SRC = path.join(DIR, "cover-bg.webp")

// Each ornament is a colour/zone class of the painting, split left/right so a
// tree and its mirror can enter separately. Front-to-back order for z-stacking
// (the array is written back-to-front in the manifest).
const ORNAMENTS = [
  { key: "pine-left", side: "l", d: 1800, y: 1900 },
  { key: "pine-right", side: "r", d: 1800, y: 1900 },
  { key: "willow-left", side: "l", d: 1700, y: 1500 },
  { key: "willow-right", side: "r", d: 1700, y: 1500 },
  { key: "branch-left", side: "l", d: 2100, y: 1500 },
  { key: "branch-right", side: "r", d: 2100, y: 1500 },
  { key: "lily-left", side: "l", d: 1700, y: 1300 },
  { key: "lily-right", side: "r", d: 1700, y: 1300 },
  { key: "grass", side: "c", d: 1800, y: 1300 },
]

const { data, info } = await sharp(SRC).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
const W = info.width
const H = info.height
const C = info.channels
const N = W * H

const plant = new Uint8Array(N)
for (let i = 0; i < N; i++) {
  const r = data[i * C]
  const g = data[i * C + 1]
  const b = data[i * C + 2]
  const mx = Math.max(r, g, b)
  const mn = Math.min(r, g, b)
  const sat = mx === 0 ? 0 : (mx - mn) / mx
  const v = mx / 255
  const green = g - (r + b) / 2
  let a = 0
  if (green > 10) a = Math.min(1, (green - 10) / 24)
  if (sat > 0.1 && v < 0.94) a = Math.max(a, Math.min(1, (sat - 0.1) / 0.14))
  if (v < 0.52) a = Math.max(a, 0.85)
  plant[i] = Math.round(a * 255)
}

// ── clean paper base ─────────────────────────────────────────────────────
const solid = new Uint8Array(N)
for (let i = 0; i < N; i++) solid[i] = plant[i] > 18 ? 1 : 0
const dilate = (src, rounds) => {
  let cur = src
  for (let r = 0; r < rounds; r++) {
    const out = new Uint8Array(N)
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const i = y * W + x
        if (cur[i]) {
          out[i] = 1
          continue
        }
        if (
          (x > 0 && cur[i - 1]) ||
          (x < W - 1 && cur[i + 1]) ||
          (y > 0 && cur[i - W]) ||
          (y < H - 1 && cur[i + W])
        )
          out[i] = 1
      }
    }
    cur = out
  }
  return cur
}
const covered = dilate(solid, 6)

const known = new Uint8Array(N)
const queue = new Int32Array(N)
let head = 0
let tail = 0
for (let i = 0; i < N; i++) {
  if (!covered[i]) {
    known[i] = 1
    continue
  }
  const x = i % W
  const y = (i / W) | 0
  if (
    (x > 0 && !covered[i - 1]) ||
    (x < W - 1 && !covered[i + 1]) ||
    (y > 0 && !covered[i - W]) ||
    (y < H - 1 && !covered[i + W])
  )
    queue[tail++] = i
}
const filled = Buffer.from(data)
while (head < tail) {
  const i = queue[head++]
  if (known[i]) continue
  const x = i % W
  const y = (i / W) | 0
  let r = 0
  let g = 0
  let b = 0
  let n = 0
  const take = (j) => {
    r += filled[j * C]
    g += filled[j * C + 1]
    b += filled[j * C + 2]
    n++
  }
  if (x > 0 && known[i - 1]) take(i - 1)
  if (x < W - 1 && known[i + 1]) take(i + 1)
  if (y > 0 && known[i - W]) take(i - W)
  if (y < H - 1 && known[i + W]) take(i + W)
  if (n === 0) continue
  filled[i * C] = r / n
  filled[i * C + 1] = g / n
  filled[i * C + 2] = b / n
  known[i] = 1
  for (const j of [i - 1, i + 1, i - W, i + W]) {
    if (j < 0 || j >= N || known[j] || !covered[j]) continue
    queue[tail++] = j
  }
}

const fillRaw = await sharp(filled, { raw: { width: W, height: H, channels: C } })
  .blur(18)
  .raw()
  .toBuffer({ resolveWithObject: true })
const softRaw = await sharp(Buffer.from(covered.map((v) => v * 255)), {
  raw: { width: W, height: H, channels: 1 },
})
  .blur(6)
  .raw()
  .toBuffer({ resolveWithObject: true })
const softMask = softRaw.data
const softC = softRaw.info.channels
const fill = fillRaw.data
const fillC = fillRaw.info.channels

const base = Buffer.alloc(N * 4)
for (let i = 0; i < N; i++) {
  const m = softMask[i * softC] / 255
  base[i * 4] = data[i * C] * (1 - m) + fill[i * fillC] * m
  base[i * 4 + 1] = data[i * C + 1] * (1 - m) + fill[i * fillC + 1] * m
  base[i * 4 + 2] = data[i * C + 2] * (1 - m) + fill[i * fillC + 2] * m
  base[i * 4 + 3] = 255
}
await sharp(base, { raw: { width: W, height: H, channels: 4 } })
  .webp({ quality: 80, effort: 6 })
  .toFile(path.join(DIR, "cover-scene-base.webp"))

// ── classify every plant pixel into one ornament ────────────────────────
const assign = new Int8Array(N).fill(-1)
for (let y = 0; y < H; y++) {
  const yn = y / H
  for (let x = 0; x < W; x++) {
    const i = y * W + x
    if (!plant[i]) continue
    const r = data[i * C]
    const g = data[i * C + 1]
    const b = data[i * C + 2]
    const mx = Math.max(r, g, b)
    const mn = Math.min(r, g, b)
    const sat = mx === 0 ? 0 : (mx - mn) / mx
    const v = mx / 255
    const side = x < W / 2 ? "l" : "r"
    let idx
    if (yn > 0.79) idx = ORNAMENTS.findIndex((o) => o.key === "grass")
    else if (v > 0.84 && sat < 0.16 && yn > 0.52) idx = ORNAMENTS.findIndex((o) => o.key === `lily-${side === "l" ? "left" : "right"}`)
    else if (yn < 0.3 && v > 0.55) idx = ORNAMENTS.findIndex((o) => o.key === `branch-${side === "l" ? "left" : "right"}`)
    else if (yn >= 0.36 && yn < 0.82 && v >= 0.55) idx = ORNAMENTS.findIndex((o) => o.key === `willow-${side === "l" ? "left" : "right"}`)
    else idx = ORNAMENTS.findIndex((o) => o.key === `pine-${side === "l" ? "left" : "right"}`)
    assign[i] = idx
  }
}

const manifest = []
for (let li = 0; li < ORNAMENTS.length; li++) {
  const region = ORNAMENTS[li]
  let x0 = W
  let y0 = H
  let x1 = 0
  let y1 = 0
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const i = y * W + x
      if (assign[i] !== li) continue
      if (x < x0) x0 = x
      if (x > x1) x1 = x
      if (y < y0) y0 = y
      if (y > y1) y1 = y
    }
  }
  if (x1 <= x0) continue
  const pad = 6
  x0 = Math.max(0, x0 - pad)
  y0 = Math.max(0, y0 - pad)
  x1 = Math.min(W - 1, x1 + pad)
  y1 = Math.min(H - 1, y1 + pad)
  const w = x1 - x0 + 1
  const h = y1 - y0 + 1
  const buf = Buffer.alloc(w * h * 4)
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const sx = x0 + x
      const sy = y0 + y
      const si = sy * W + sx
      if (assign[si] !== li) continue
      const di = (y * w + x) * 4
      buf[di] = data[si * C]
      buf[di + 1] = data[si * C + 1]
      buf[di + 2] = data[si * C + 2]
      buf[di + 3] = plant[si]
    }
  }
  await sharp(buf, { raw: { width: w, height: h, channels: 4 } })
    .webp({ quality: 84, alphaQuality: 92, effort: 6 })
    .toFile(path.join(DIR, `cover-scene-${region.key}.webp`))
  manifest.push({
    key: region.key,
    src: `/templates/british-garden/cover-scene-${region.key}.webp`,
    d: region.d,
    y: region.y,
    left: +((x0 / W) * 100).toFixed(4),
    top: +((y0 / H) * 100).toFixed(4),
    width: +((w / W) * 100).toFixed(4),
    height: +((h / H) * 100).toFixed(4),
  })
}
fs.writeFileSync(path.join(DIR, "cover-scene.json"), JSON.stringify(manifest, null, 2))
for (const m of manifest) console.log(`${m.key}: ${m.width}%×${m.height}% @ ${m.left},${m.top}`)
