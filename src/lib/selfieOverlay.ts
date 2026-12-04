// Shared selfie frame: a bottom name/date band drawn onto a captured frame.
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
  const frameH = Math.round(height * 0.12)
  const scrim = ctx.createLinearGradient(0, height - frameH, 0, height)
  scrim.addColorStop(0, "rgba(0,0,0,0)")
  scrim.addColorStop(1, "rgba(0,0,0,0.58)")
  ctx.fillStyle = scrim
  ctx.fillRect(0, height - frameH, width, frameH)
  ctx.fillStyle = "rgba(248,245,240,0.96)"
  ctx.textAlign = "center"
  ctx.font = `${Math.round(width * 0.045)}px 'Playfair Display', serif`
  ctx.fillText(coupleName, width / 2, height - frameH * 0.55)
  ctx.fillStyle = "rgba(248,245,240,0.78)"
  ctx.font = `${Math.round(width * 0.022)}px 'Playfair Display', serif`
  ctx.fillText(endDate, width / 2, height - frameH * 0.22)
}
