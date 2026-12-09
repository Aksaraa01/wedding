// Vendored art for the British Garden template (Katsudoto "exclusive cassie"
// reference). Every file lives in public/templates/british-garden/ — nothing is
// hotlinked from the reference host. Ornament ids are the reference's own
// names (orn-01 … orn-72, bird-1, bird-2) so the ported CSS keeps working.
const BASE = "/templates/british-garden"

export const BG = {
  base: BASE,
  // paper + paintings (opaque, served as jpg)
  texture: `${BASE}/texture-1.jpg`,
  painting: `${BASE}/bg-cover.jpg`,
  // Garden scene behind the welcome, split into a pale paper base plus the
  // plant clusters (built by scripts/build-british-garden-scene.mjs).
  coverScene: `${BASE}/cover-bg.webp`,
  coverSceneBase: `${BASE}/cover-scene-base.webp`,
  // framing / masks
  frameCover: `${BASE}/frame-cover.webp`,
  frameCouple: `${BASE}/frame-couple.webp`,
  frameEvent: `${BASE}/frame-event.webp`,
  frameCountdown: `${BASE}/frame-sd.webp`,
  maskCover: `${BASE}/mask-cover.webp`,
  maskCouple: `${BASE}/mask-couple.webp`,
  divider: `${BASE}/divid-1.webp`,
  // dress-code pictograms
  dressMan: `${BASE}/dress-man.webp`,
  dressWoman: `${BASE}/dress-woman.webp`,
  // brand badge (footer)
  aksaraaLogo: `${BASE}/aksaraa-logo.jpg`,
} as const

/**
 * Decorative layers of the welcome scene. Geometry is a percentage of the
 * 1000×1910 art; the timings are the reference cover ornaments' own AOS
 * values (duration / delay) so every cluster enters like the florals around
 * the photo frame.
 */
export const COVER_SCENE_LAYERS = [
  { key: "left", src: `${BASE}/cover-scene-left.webp`, d: 1800, y: 1500, left: 0, top: 27.6963, width: 39.9, height: 43.6649 },
  { key: "right", src: `${BASE}/cover-scene-right.webp`, d: 1800, y: 1500, left: 61.8, top: 27.6963, width: 38.2, height: 43.6649 },
  { key: "top-left", src: `${BASE}/cover-scene-top-left.webp`, d: 2100, y: 1900, left: 0, top: 5.4974, width: 25.2, height: 22.8272 },
  { key: "top-right", src: `${BASE}/cover-scene-top-right.webp`, d: 2100, y: 1900, left: 72.6, top: 0, width: 27.4, height: 28.3246 },
  { key: "bottom-left", src: `${BASE}/cover-scene-bottom-left.webp`, d: 1700, y: 1300, left: 0, top: 70.733, width: 50.6, height: 29.267 },
  { key: "bottom-right", src: `${BASE}/cover-scene-bottom-right.webp`, d: 1700, y: 1300, left: 49.4, top: 70.733, width: 50.6, height: 29.267 },
] as const

const OPAQUE = new Set(["bg-cover", "texture-1"])

/** Resolves an ornament id (e.g. "orn-43") to its vendored URL. */
export function ornament(id: string): string {
  const ext = OPAQUE.has(id) ? "jpg" : "webp"
  return `${BASE}/${id}.${ext}`
}
