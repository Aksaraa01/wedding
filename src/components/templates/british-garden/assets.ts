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
  // Gardener scene behind the welcome (a still from the reference's cover film).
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
 * The welcome still split into its plant ornaments (clean paper base + colour
 * classes). Geometry is a percentage of the 1000×1910 art; the timings are the
 * reference cover-ornament AOS values. Order is back-to-front.
 */
export const COVER_SCENE_LAYERS = [
  { key: "pine-left", src: `${BASE}/cover-scene-pine-left.webp`, d: 1800, y: 1900, left: 0, top: 5.4974, width: 39.9, height: 73.822 },
  { key: "pine-right", src: `${BASE}/cover-scene-pine-right.webp`, d: 1800, y: 1900, left: 61.8, top: 0, width: 38.2, height: 79.3194 },
  { key: "willow-left", src: `${BASE}/cover-scene-willow-left.webp`, d: 1700, y: 1500, left: 0, top: 35.7068, width: 39.5, height: 43.6126 },
  { key: "willow-right", src: `${BASE}/cover-scene-willow-right.webp`, d: 1700, y: 1500, left: 61.4, top: 35.7068, width: 38.6, height: 43.6126 },
  { key: "branch-left", src: `${BASE}/cover-scene-branch-left.webp`, d: 2100, y: 1500, left: 0, top: 5.5497, width: 25.3, height: 24.7644 },
  { key: "branch-right", src: `${BASE}/cover-scene-branch-right.webp`, d: 2100, y: 1500, left: 72.5, top: 3.1937, width: 27.5, height: 27.1204 },
  { key: "lily-left", src: `${BASE}/cover-scene-lily-left.webp`, d: 1700, y: 1300, left: 0, top: 51.7277, width: 39.6, height: 27.5916 },
  { key: "lily-right", src: `${BASE}/cover-scene-lily-right.webp`, d: 1700, y: 1300, left: 61.2, top: 51.7277, width: 38.8, height: 27.5916 },
  { key: "grass", src: `${BASE}/cover-scene-grass.webp`, d: 1800, y: 1300, left: 0, top: 78.6911, width: 100, height: 21.3089 },
] as const

const OPAQUE = new Set(["bg-cover", "texture-1"])

/** Resolves an ornament id (e.g. "orn-43") to its vendored URL. */
export function ornament(id: string): string {
  const ext = OPAQUE.has(id) ? "jpg" : "webp"
  return `${BASE}/${id}.${ext}`
}
