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
  // Sizes are proportional to the shorter canvas edge so portrait and
  // landscape captures keep the same visual scale. The live HTML preview uses
  // the matching vmin equivalents.
  const base = Math.min(width, height)
  const padX = width * 0.06
  const padY = base * 0.02
  const gap = base * 0.012
  const sepGap = base * 0.011
  const dia = Math.max(3, Math.round(base * 0.004))
  const maxW = width - padX * 2
  const serif = (px: number, weight = 600) => `${weight} ${px}px 'Playfair Display', Georgia, serif`
  const sans = (px: number, weight = 700) => `${weight} ${px}px 'Plus Jakarta Sans', 'Inter', Arial, sans-serif`

  const eyebrowSize = Math.max(10, Math.round(base * 0.015))
  const dateSize = Math.max(10, Math.round(base * 0.018))
  const nameStartSize = Math.max(14, Math.round(base * 0.03))

  // Couple name: always ONE row inside the left/right padding. The ampersand
  // gets its own accent colour so both names are easy to tell apart. Font
  // shrinks dynamically to fit, then compresses horizontally as a last resort.
  const nameColor = "#4f1519"
  const ampColor = "#B34E3F"
  const nameParts = coupleName.split(" & ")
  const nameSegments =
    nameParts.length > 1
      ? [
          { text: nameParts[0], fill: nameColor },
          { text: " & ", fill: ampColor },
          { text: nameParts.slice(1).join(" & "), fill: nameColor },
        ]
      : [{ text: coupleName, fill: nameColor }]
  const measureNameAt = (size: number) => {
    ctx.font = serif(size)
    return nameSegments.reduce((sum, seg) => sum + ctx.measureText(seg.text).width, 0)
  }
  const minNameSize = Math.max(11, Math.round(base * 0.017))
  let nameSize = nameStartSize
  while (nameSize > minNameSize && measureNameAt(nameSize) > maxW) {
    nameSize -= 1
  }
  const nameW = measureNameAt(nameSize)

  // Two-row plate: THE WEDDING OF ◆ date on one row, couple name below.
  const lineFactor = 1.25
  const metaLineH = Math.max(eyebrowSize, dateSize) * lineFactor
  const nameLineH = nameSize * lineFactor
  const bandH = Math.ceil(padY * 2 + metaLineH + gap + nameLineH)
  const top = height - bandH

  // Ivory plate: readable on any photo colour, gold hairline on top.
  ctx.fillStyle = "rgba(252,248,241,0.97)"
  ctx.fillRect(0, top, width, bandH)
  ctx.fillStyle = "rgba(184,149,105,0.9)"
  ctx.fillRect(0, top, width, Math.max(1, Math.round(height * 0.0015)))

  const measureTracked = (text: string, tracking: number) => {
    const chars = [...text]
    return (
      chars.reduce((sum, ch) => sum + ctx.measureText(ch).width, 0) +
      tracking * Math.max(0, chars.length - 1)
    )
  }
  const drawTrackedAt = (text: string, startX: number, cy: number, tracking: number, fill: string) => {
    const chars = [...text]
    let x = startX
    ctx.textAlign = "left"
    ctx.textBaseline = "middle"
    ctx.fillStyle = fill
    chars.forEach((ch) => {
      ctx.fillText(ch, x, cy)
      x += ctx.measureText(ch).width + tracking
    })
  }

  // Row 1: THE WEDDING OF ◆ date
  let y = top + padY
  const metaCy = y + metaLineH / 2
  const eyebrowTracking = eyebrowSize * 0.22
  const dateTracking = dateSize * 0.1
  ctx.font = sans(eyebrowSize, 700)
  const eyebrowW = measureTracked("THE WEDDING OF", eyebrowTracking)
  ctx.font = sans(dateSize, 600)
  const dateW = endDate ? measureTracked(endDate, dateTracking) : 0
  const separatorW = endDate ? sepGap * 2 + dia : 0
  const metaTotal = eyebrowW + separatorW + dateW
  let x = width / 2 - metaTotal / 2
  ctx.font = sans(eyebrowSize, 700)
  drawTrackedAt("THE WEDDING OF", x, metaCy, eyebrowTracking, "#B34E3F")
  x += eyebrowW
  if (endDate) {
    x += sepGap
    ctx.save()
    ctx.translate(x + dia / 2, metaCy)
    ctx.rotate(Math.PI / 4)
    ctx.fillStyle = "#b89569"
    ctx.fillRect(-dia / 2, -dia / 2, dia, dia)
    ctx.restore()
    x += dia + sepGap
    ctx.font = sans(dateSize, 600)
    drawTrackedAt(endDate, x, metaCy, dateTracking, "#6b2b2d")
  }
  y += metaLineH + gap

  // Row 2: couple name (ampersand in accent colour)
  ctx.font = serif(nameSize)
  ctx.textAlign = "left"
  ctx.textBaseline = "middle"
  const nameY = y + nameLineH / 2
  if (nameW > maxW) {
    ctx.save()
    ctx.translate(width / 2, nameY)
    ctx.scale(maxW / nameW, 1)
    let drawX = -nameW / 2
    for (const seg of nameSegments) {
      ctx.fillStyle = seg.fill
      ctx.fillText(seg.text, drawX, 0)
      drawX += ctx.measureText(seg.text).width
    }
    ctx.restore()
  } else {
    let drawX = (width - nameW) / 2
    for (const seg of nameSegments) {
      ctx.fillStyle = seg.fill
      ctx.fillText(seg.text, drawX, nameY)
      drawX += ctx.measureText(seg.text).width
    }
  }
}
