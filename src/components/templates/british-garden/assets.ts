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

const OPAQUE = new Set(["bg-cover", "texture-1"])

/** Resolves an ornament id (e.g. "orn-43") to its vendored URL. */
export function ornament(id: string): string {
  const ext = OPAQUE.has(id) ? "jpg" : "webp"
  return `${BASE}/${id}.${ext}`
}
