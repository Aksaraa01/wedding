#!/usr/bin/env node
/**
 * Split the British Garden welcome scene into a clean paper base plus the
 * decorative plant clusters that sit on it, so the hero can animate each
 * cluster in like the reference's cover ornaments.
 *
 * The source (`cover-bg.webp`) is one flat 1000×1910 watercolour. This script
 * keys the plants out by saturation/value, inpaints the paper behind them, and
 * writes one transparent webp per cluster with its bounding box. At rest the
 * base + layers reconstruct the original pixel for pixel; only the entrance
 * animation moves them.
 *
 * Run: node scripts/build-british-garden-scene.mjs
 */
import fs from "node:fs"
import path from "node:path"
import sharp from "sharp"

const ROOT = path.resolve(import.meta.dirname, "..")
const DIR = path.join(ROOT, "public/templates/british-garden")
const SRC = path.join(DIR, "cover-bg.webp")

// Reference cover-ornament timings (duration, delay) shared by each pair.
const LAYERS = [
  { key: "left", d: 1800, y: 1500, match: (x, y, w, h) => y >= h * 0.26 && y < h * 0.73 && x < w * 0.5 },
  { key: "right", d: 1800, y: 1500, match: (x, y, w, h) => y >= h * 0.26 && y < h * 0.73 && x >= w * 0.5 },
  { key: "top-left", d: 2100, y: 1900, match: (x, y, w, h) => y < h * 0.28 && x < w * 0.5 },
  { key: "top-right", d: 2100, y: 1900, match: (x, y, w, h) => y < h * 0.28 && x >= w * 0.5 },
  { key: "bottom-left", d: 1700, y: 1300, match: (x, y, w, h) => y >= h * 0.71 && x < w * 0.5 },
  { key: "bottom-right", d: 1700, y: 1300, match: (x, y, w, h) => y >= h * 0.71 && x >= w * 0.5 },
]

// Bottom wins over trees, top wins over trees: assign every pixel once.
const PRIORITY = ["bottom-left", "bottom-right", "top-left", "top-right", "left", "right"]

const { data, info } = await sharp(SRC).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
const W = info.width
const H = info.height
const C = info.channels

const plant = new Uint8Array(W * H)
for (let i = 0; i < W * H; i++) {
  const r = data[i * C]
  const g = data[i * C + 1]
  const b = data[i * C + 2]
  const mx = Math.max(r, g, b)
  const mn = Math.min(r, g, b)
  const sat = mx === 0 ? 0 : (mx - mn) / mx
  const v = mx / 255
  const green = g - (r + b) / 2
  let a = 0
  if (green > 14) a = Math.min(1, (green - 14) / 26)
  if (sat > 0.14 && v < 0.92) a = Math.max(a, Math.min(1, (sat - 0.14) / 0.12))
  if (v < 0.55) a = Math.max(a, 0.9)
  plant[i] = Math.round(a * 255)
}

// The base keeps the painted paper intact and pushes every plant pixel to a
// pale underpainting. The layers sit exactly on top at rest, so the scene is
// unchanged; during the entrance the faint wash reads as depth instead of a
// hard cut-out.
const PAPER = { r: 245, g: 241, b: 230 }
const base = Buffer.alloc(W * H * 4)
for (let i = 0; i < W * H; i++) {
  const m = (plant[i] / 255) * 0.84
  base[i * 4] = data[i * C] * (1 - m) + PAPER.r * m
  base[i * 4 + 1] = data[i * C + 1] * (1 - m) + PAPER.g * m
  base[i * 4 + 2] = data[i * C + 2] * (1 - m) + PAPER.b * m
  base[i * 4 + 3] = 255
}
await sharp(base, { raw: { width: W, height: H, channels: 4 } })
  .webp({ quality: 78, effort: 6 })
  .toFile(path.join(DIR, "cover-scene-base.webp"))

// Per-cluster layers, cropped to their own bounding box.
const assign = new Uint8Array(W * H) // layer index + 1
const order = PRIORITY.map((key) => LAYERS.findIndex((l) => l.key === key))
for (let y = 0; y < H; y++) {
  for (let x = 0; x < W; x++) {
    const i = y * W + x
    if (!plant[i]) continue
    for (const li of order) {
      if (LAYERS[li].match(x, y, W, H)) {
        assign[i] = li + 1
        break
      }
    }
  }
}

const format = LAYERS.map((layer, li) => {
  let x0 = W
  let y0 = H
  let x1 = 0
  let y1 = 0
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const i = y * W + x
      if (assign[i] !== li + 1) continue
      if (x < x0) x0 = x
      if (x > x1) x1 = x
      if (y < y0) y0 = y
      if (y > y1) y1 = y
    }
  }
  const pad = 6
  x0 = Math.max(0, x0 - pad)
  y0 = Math.max(0, y0 - pad)
  x1 = Math.min(W - 1, x1 + pad)
  y1 = Math.min(H - 1, y1 + pad)
  const w = x1 - x0 + 1
  const h = y1 - y0 + 1
  return { ...layer, li, x0, y0, w, h }
})

for (const layer of format) {
  const buf = Buffer.alloc(layer.w * layer.h * 4)
  for (let y = 0; y < layer.h; y++) {
    for (let x = 0; x < layer.w; x++) {
      const sx = layer.x0 + x
      const sy = layer.y0 + y
      const si = sy * W + sx
      const di = (y * layer.w + x) * 4
      if (assign[si] !== layer.li + 1) continue
      buf[di] = data[si * C]
      buf[di + 1] = data[si * C + 1]
      buf[di + 2] = data[si * C + 2]
      buf[di + 3] = plant[si]
    }
  }
  await sharp(buf, { raw: { width: layer.w, height: layer.h, channels: 4 } })
    .webp({ quality: 84, alphaQuality: 92, effort: 6 })
    .toFile(path.join(DIR, `cover-scene-${layer.key}.webp`))
}

const manifest = format.map((l) => ({
  key: l.key,
  src: `/templates/british-garden/cover-scene-${l.key}.webp`,
  d: l.d,
  y: l.y,
  left: +(l.x0 / W * 100).toFixed(4),
  top: +(l.y0 / H * 100).toFixed(4),
  width: +(l.w / W * 100).toFixed(4),
  height: +(l.h / H * 100).toFixed(4),
}))
fs.writeFileSync(path.join(DIR, "cover-scene.json"), JSON.stringify(manifest, null, 2))
console.log(manifest.map((m) => `${m.key}: ${m.width}%×${m.height}% @ ${m.left},${m.top}`).join("\n"))
console.log(`\nWrote cover-scene-base.webp, ${format.length} layers and cover-scene.json`)
