// Art shipped with the Mandailing Memories template. Decorative surfaces only —
// couple photos, names, dates and copy always come from the profile.
const base = "/templates/adat-mandailing"

export const AM_ART = {
  coverTop: `${base}/cover-top.webp`,
  coverFoot: `${base}/cover-foot.webp`,
  paper: `${base}/paper.webp`,
  redBand: `${base}/red-band.webp`,
  frameStrip: `${base}/frame-strip.webp`,
  bulang: `${base}/bulang.webp`,
  ampu: `${base}/ampu.webp`,
  bagas: `${base}/bagas.webp`,
  betelSpray: `${base}/betel-spray.webp`,
  gordang: `${base}/gordang.webp`,
  plaque: `${base}/plaque.webp`,
  calendar: `${base}/calendar.webp`,
  cornerFlower: `${base}/corner-flower.webp`,
  flower: `${base}/flower.webp`,
  gift: `${base}/gift.webp`,
  songketTab: `${base}/songket-tab.webp`,
  betelDivider: `${base}/betel-divider.webp`,
  thanks: `${base}/thanks.webp`,
  umbrella: `${base}/umbrella.webp`,
  tortor: `${base}/tortor.webp`,
  bride: `${base}/bride.webp`,
  groom: `${base}/groom.webp`,
  couple: `${base}/couple.webp`,
} as const

// Same track as the reference invitation ("Dua Sejoli Sipaingot Pernikahan").
// The original 6:49 MP3 has 7.25s of leading silence (the reference's
// `startAt: 7` skips it); our vendored copy trims that silence and is encoded
// as 27 kbps AAC mono (1.41 MB) so it fits the repo/gateway media budget.
// Couples who pick their own Aksaraa track keep their own track_url.
export const AM_MUSIC = `${base}/music.m4a`

// Intrinsic ratios used to reserve boxes (prevents layout shift and keeps the
// proportion of the frame/plaque art at every width).
export const AM_RATIO = {
  plaque: 640 / 120,
  calendar: 720 / 711,
  betelDivider: 600 / 114,
  couple: 0.59,
  bride: 225 / 760,
  groom: 253 / 760,
} as const

// Normalised inner window of the plaque and calendar artwork (left, top,
// right, bottom as fractions of the image box), measured from the art.
export const AM_CALENDAR_INNER = { left: 0.1, top: 0.36, right: 0.9, bottom: 0.92 }
export const AM_PLAQUE_INNER = { left: 0.1, top: 0.24, right: 0.9, bottom: 0.92 }
export const AM_RED_BAND_SLICE = { top: 84, side: 92 }
