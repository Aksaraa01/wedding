// Vendored Flora/Forest artwork. Every file lives in
// public/templates/florea/ and was re-encoded from the reference's PNG/JPG
// (quality 90 WebP, longest side capped at 900px) to keep the invitation light.
// The opening film is re-encoded from the reference's 16 MB / 1080x1920 master
// to 608x1080 H.264 (~3.5 MB) so it streams on this origin's bandwidth.
export const FLOREA = "/templates/florea"

export const FLOREA_ASSETS = {
  openingVideo: `${FLOREA}/opening.mp4`,
  openingPoster: `${FLOREA}/FALLBACK-FOREST-REV-1.webp`,

  paperTexture: `${FLOREA}/ASSET-FOREST-NEW-1-REVISI.webp`,
  greenTexture: `${FLOREA}/ASSET-FOREST-NEW-3.webp`,
  footerTexture: `${FLOREA}/ASET-BG-2.webp`,
  divider: `${FLOREA}/ASSET-FOREST-NEW-11-REV.webp`,

  wreath: `${FLOREA}/ASSET-FOREST-36-REV.webp`,
  pearlFrame: `${FLOREA}/ASSET-FOREST-NEW-2.webp`,

  meadow: `${FLOREA}/ASSET-FOREST-11.webp`,
  bridgeKoi: `${FLOREA}/ASSET-FOREST-12.webp`,
  arch: `${FLOREA}/ASSET-FOREST-23.webp`,
  grassStrip: `${FLOREA}/ASSET-FOREST-24.webp`,
  hangingBranch: `${FLOREA}/ASSET-FOREST-25.webp`,
  rabbit: `${FLOREA}/ASSET-FOREST-26.webp`,
  leaf: `${FLOREA}/ASSET-FOREST-28.webp`,
  cliff: `${FLOREA}/ASSET-FOREST-29.webp`,
  tree: `${FLOREA}/ASSET-FOREST-3.webp`,
  stream: `${FLOREA}/ASSET-FOREST-30.webp`,
  pond: `${FLOREA}/ASSET-FOREST-31.webp`,
  waterfall: `${FLOREA}/ASSET-FOREST-33-REV-4.webp`,
  clouds: `${FLOREA}/ASSET-FOREST-34.webp`,
  flowers: `${FLOREA}/ASSET-FOREST-14.webp`,
  treeLeft: `${FLOREA}/ASSET-FOREST-16-REV.webp`,
  treeCanopy: `${FLOREA}/ASSET-FOREST-16.webp`,
  treeRight: `${FLOREA}/ASSET-FOREST-17-REV.webp`,
  blossom: `${FLOREA}/ASSET-FOREST-18.webp`,
  flowerStem: `${FLOREA}/ASSET-FOREST-19.webp`,
  bushRow: `${FLOREA}/ASSET-FOREST-2-REV.webp`,
  branchBush: `${FLOREA}/ASSET-FOREST-6.webp`,
  tree9: `${FLOREA}/ASSET-FOREST-9.webp`,
  tree4: `${FLOREA}/ASSET-FOREST-4.webp`,
  tree5: `${FLOREA}/ASSET-FOREST-5.webp`,
  bush7: `${FLOREA}/ASSET-FOREST-7.webp`,
  bush10: `${FLOREA}/ASSET-FOREST-10.webp`,
  bush8: `${FLOREA}/ASSET-FOREST-8.webp`,
  leafSprig: `${FLOREA}/ASSET-FOREST-21.webp`,
  grassField: `${FLOREA}/ASSET-FOREST-NEW-4.webp`,
  flowerBed: `${FLOREA}/ASSET-FOREST-NEW-5.webp`,
  daisy: `${FLOREA}/ASSET-FOREST-NEW-6-REV.webp`,
  daisies: `${FLOREA}/ASSET-FOREST-NEW-7.webp`,
  forestPath: `${FLOREA}/ASSET-FOREST-NEW-8.webp`,
  daisyRow: `${FLOREA}/ASSET-FOREST-NEW-9.webp`,
  dressIcon: `${FLOREA}/ICON-DRESSCODE-LINE-BLACK.webp`,
} as const
