// Shared selfie frame: an ivory name plate drawn onto a captured frame.
// Used by the guest camera (welcome) and the concierge scanner selfie
// ("Foto Check-in") so the visual language stays identical.

export function formatEndDate(dateStr: string): string {
  if (!dateStr) return ""
  const d = new Date(dateStr)
  const dd = String(d.getDate()).padStart(2, "0")
  const mm = String(d.getMonth() + 1).padStart(2, "0")
  const yyyy = d.getFullYear()
  return `${dd}.${mm}.${yyyy}`
}

export function getEndDate(profile: any): string {
  const sessions = Array.isArray(profile.sessions) ? profile.sessions : []
  const candidates = [
    ...sessions.map((s: any) => s?.date).filter(Boolean),
    profile.akad_date,
    profile.resepsi_date,
    profile.estimated_wedding_date,
  ].filter(Boolean) as string[]
  if (candidates.length === 0) return profile.estimated_wedding_date || ""
  let max = candidates[0]
  let maxT = new Date(max).getTime()
  for (const d of candidates) {
    const t = new Date(d).getTime()
    if (!isNaN(t) && t > maxT) { maxT = t; max = d }
  }
  return max
}

type FrameCtx = CanvasRenderingContext2D

export function drawSelfieFrame(
  ctx: FrameCtx,
  width: number,
  height: number,
  coupleName: string,
  endDate: string
) {
  const bandH = Math.round(height * 0.155)
  const top = height - bandH
  const font = (px: number) => `${px}px 'Playfair Display', Georgia, serif`

  // Ivory plate: readable on any photo colour, gold hairline on top.
  ctx.fillStyle = "rgba(252,248,241,0.97)"
  ctx.fillRect(0, top, width, bandH)
  ctx.fillStyle = "rgba(184,149,105,0.9)"
  ctx.fillRect(0, top, width, Math.max(1, Math.round(height * 0.0015)))
  ctx.fillStyle = "rgba(184,149,105,0.28)"
  ctx.fillRect(0, top + Math.round(height * 0.012), width, 1)

  // Small gold ornament: short rules flanking a diamond.
  const dia = Math.max(5, Math.round(width * 0.008))
  const ornY = top + Math.round(bandH * 0.2)
  const lineW = Math.round(width * 0.028)
  const gap = Math.round(width * 0.012) + dia / 2
  ctx.fillStyle = "rgba(184,149,105,0.55)"
  ctx.fillRect(width / 2 - gap - lineW, ornY, lineW, 1)
  ctx.fillRect(width / 2 + gap, ornY, lineW, 1)
  ctx.save()
  ctx.translate(width / 2, ornY)
  ctx.rotate(Math.PI / 4)
  ctx.fillStyle = "#b89569"
  ctx.fillRect(-dia / 2, -dia / 2, dia, dia)
  ctx.restore()

  // Couple name: shrink to fit one row inside the plate, then compress
  // horizontally if a very long name still exceeds the frame.
  ctx.textAlign = "center"
  ctx.textBaseline = "alphabetic"
  const maxW = width * 0.86
  let size = Math.round(width * 0.048)
  const minSize = Math.round(width * 0.026)
  ctx.font = font(size)
  while (size > minSize && ctx.measureText(coupleName).width > maxW) {
    size -= 1
    ctx.font = font(size)
  }
  ctx.fillStyle = "#4f1519"
  const nameY = top + Math.round(bandH * 0.62)
  const nameW = ctx.measureText(coupleName).width
  if (nameW > maxW) {
    ctx.save()
    ctx.translate(width / 2, nameY)
    ctx.scale(maxW / nameW, 1)
    ctx.fillText(coupleName, 0, 0)
    ctx.restore()
  } else {
    ctx.fillText(coupleName, width / 2, nameY)
  }

  if (endDate) {
    ctx.fillStyle = "#6b2b2d"
    ctx.font = font(Math.round(width * 0.021))
    ctx.fillText(endDate, width / 2, top + Math.round(bandH * 0.88))
  }
}
