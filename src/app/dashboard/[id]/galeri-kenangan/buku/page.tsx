"use client"

import { use, useEffect, useMemo, useState } from "react"
import { displayCategory } from "@/lib/gallery-client"
import { resolveCoupleName } from "@/lib/coupleName"
import { ASSETS } from "@/lib/assets"

const SERIF: React.CSSProperties = { fontFamily: "'Playfair Display', Georgia, serif" }
const BODY: React.CSSProperties = { fontFamily: "'EB Garamond', Georgia, serif" }
const SANS: React.CSSProperties = { fontFamily: "'Plus Jakarta Sans', sans-serif" }

const INK = "#4f1519"
const MAROON = "#6b2b2d"
const GOLD = "#b89569"
const PAPER = "#fdfbf7"
const CREAM = "#f4ece3"

type Orientation = "portrait" | "landscape" | "square"

type Photo = {
  url: string
  caption: string | null
  created_at: string
  source: string | null
  orientation: Orientation
}

type Entry = {
  key: string
  name: string
  category: string | null
  message: string | null
  photos: Photo[]
}

type Couple = {
  coupleName: string
  initials: string
  dateLabel: string
  timeLabel: string
  venue: string
  coverUrl: string
}

function initialsOf(name: string): string {
  const parts = String(name || "").split("&").map((s) => s.trim()).filter(Boolean)
  const take = (s: string) => (s.trim()[0] || "").toUpperCase()
  if (parts.length >= 2) return take(parts[0]) + take(parts[1])
  return (String(name || "").trim()[0] || "A").toUpperCase()
}

function formatEventDate(value: string | null | undefined): string {
  const raw = (value || "").trim()
  if (!raw) return ""
  const d = new Date(/^\d{4}-\d{2}-\d{2}$/.test(raw) ? `${raw}T00:00:00+07:00` : raw)
  if (Number.isNaN(d.getTime())) return ""
  return d.toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Jakarta" })
}

// Orientation is measured client-side, before pages are built, so the layout
// never crops a landscape group photo into a portrait slot (and vice versa).
function measurePhoto(url: string): Promise<Orientation> {
  return new Promise((resolve) => {
    if (typeof window === "undefined") return resolve("portrait")
    const img = new window.Image()
    const done = () => {
      const w = img.naturalWidth || 0
      const h = img.naturalHeight || 0
      if (!w || !h) return resolve("portrait")
      const ratio = w / h
      resolve(ratio > 1.08 ? "landscape" : ratio < 0.92 ? "portrait" : "square")
    }
    img.onload = done
    img.onerror = () => resolve("portrait")
    img.src = url
  })
}

// All-portrait entries get large 3-column pages, balanced evenly (10 photos
// become 5 + 5, never 6 + 4). Entries with landscape photos pack each page
// separately: a page with at most one landscape stays 3 columns (large
// portraits), while pages with two or more landscapes use 4 columns so two
// landscapes fit side by side. No group photo is cropped and two rows/page max.
function packPage(photos: Photo[], start: number, cols: 3 | 4): { photos: Photo[]; next: number } {
  const page: Photo[] = []
  let used = 0
  let rows = 1
  let i = start
  while (i < photos.length) {
    const photo = photos[i]
    const span = photo.orientation === "landscape" ? 2 : 1
    if (used + span > cols) {
      if (rows === 2) break
      rows += 1
      used = 0
    }
    page.push(photo)
    used += span
    i += 1
  }
  return { photos: page, next: i }
}

function paginateEntry(entry: Entry): { photos: Photo[]; cols: 3 | 4 }[] {
  if (entry.photos.length === 0) return []
  const hasLandscape = entry.photos.some((p) => p.orientation === "landscape")
  if (!hasLandscape) {
    const totalPages = Math.ceil(entry.photos.length / 6)
    const pages: { photos: Photo[]; cols: 3 | 4 }[] = []
    let i = 0
    for (let p = 0; p < totalPages; p++) {
      const take = Math.ceil((entry.photos.length - i) / (totalPages - p))
      pages.push({ photos: entry.photos.slice(i, i + take), cols: 3 })
      i += take
    }
    return pages
  }

  const pages: { photos: Photo[]; cols: 3 | 4 }[] = []
  let i = 0
  while (i < entry.photos.length) {
    const four = packPage(entry.photos, i, 4)
    const fourLand = four.photos.filter((p) => p.orientation === "landscape").length
    if (fourLand > 1) {
      pages.push({ photos: four.photos, cols: 4 })
      i = four.next
    } else {
      const three = packPage(entry.photos, i, 3)
      const threeLand = three.photos.filter((p) => p.orientation === "landscape").length
      const leavesOnePortrait =
        three.next === entry.photos.length - 1 &&
        threeLand === 1 &&
        entry.photos[three.next]?.orientation !== "landscape" &&
        four.next === entry.photos.length
      if (threeLand > 1 || leavesOnePortrait) {
        pages.push({ photos: four.photos, cols: 4 })
        i = four.next
      } else {
        pages.push({ photos: three.photos, cols: 3 })
        i = three.next
      }
    }
    if (pages[pages.length - 1].photos.length === 0) {
      pages.push({ photos: [entry.photos[i]], cols: 4 })
      i += 1
    }
  }
  return pages
}

function PageFrame({ dark = false }: { dark?: boolean }) {
  const outer = dark ? "rgba(90,62,40,.38)" : "rgba(79,21,25,.10)"
  const inner = dark ? "rgba(150,110,70,.55)" : "rgba(184,149,105,.38)"
  const dot = dark ? "#a97f4f" : GOLD
  const corner = (style: React.CSSProperties) => (
    <span className="absolute pointer-events-none" style={{ width: 5, height: 5, background: dot, transform: "rotate(45deg)", zIndex: 4, ...style }} />
  )
  return (
    <>
      <div className="absolute pointer-events-none" style={{ inset: 14, border: `1px solid ${outer}`, zIndex: 3 }} />
      <div className="absolute pointer-events-none" style={{ inset: 26, border: `1px solid ${inner}`, zIndex: 3 }} />
      {corner({ left: 23.5, top: 23.5 })}
      {corner({ right: 23.5, top: 23.5 })}
      {corner({ left: 23.5, bottom: 23.5 })}
      {corner({ right: 23.5, bottom: 23.5 })}
    </>
  )
}

function Brand({ light = false }: { light?: boolean }) {
  return (
    <span className="flex items-center gap-2.5">
      <span
        className="rounded-full flex items-center justify-center shrink-0 overflow-hidden"
        style={{
          width: 26,
          height: 26,
          padding: 2,
          background: light ? "rgba(255,255,255,.96)" : "#fff",
          border: `1px solid ${light ? "rgba(255,255,255,.6)" : "#e4d7cb"}`,
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={ASSETS.galeriEnvelope.aksaraaLogo} alt="Aksaraa" className="w-full h-full object-contain rounded-full" />
      </span>
      <span
        className="text-[10px] uppercase"
        style={{ ...SANS, letterSpacing: ".24em", fontWeight: 500, color: light ? "rgba(251,247,239,.88)" : "#735955" }}
      >
        Aksaraa Official
      </span>
    </span>
  )
}

function Folio({ right }: { right: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between border-b border-[#e6dcce] pb-3">
      <Brand />
      <span className="flex items-center gap-1.5 font-medium text-[10.5px] uppercase" style={{ ...SANS, letterSpacing: ".22em", color: MAROON }}>
        {right}
      </span>
    </div>
  )
}

function Emblem({ size, mono }: { size: number; mono: string }) {
  const text = (mono || "").trim()
  const fontSize = text.length > 2
    ? Math.max(10, Math.round((size * 0.32 * 2) / text.length))
    : Math.round(size * 0.32)
  return (
    <div
      className="rounded-full flex items-center justify-center shrink-0"
      style={{ width: size, height: size, backgroundColor: CREAM, border: "1px solid #cbb08a" }}
    >
      <span style={{ ...SERIF, fontSize, color: INK, fontWeight: 600, letterSpacing: ".06em", lineHeight: 1, whiteSpace: "nowrap" }}>{text || "A"}</span>
    </div>
  )
}

function Divider({ width = 192 }: { width?: number }) {
  return (
    <div className="flex items-center justify-center gap-3 mx-auto" style={{ width }}>
      <span className="h-px flex-1" style={{ background: "linear-gradient(to right, transparent, #b89569)" }} />
      <span style={{ width: 5, height: 5, background: GOLD, transform: "rotate(45deg)" }} />
      <span className="h-px flex-1" style={{ background: "linear-gradient(to left, transparent, #b89569)" }} />
    </div>
  )
}

function BottomBar({ couple, right }: { couple: string; right?: string }) {
  return (
    <div
      className="flex items-center justify-between text-[10px] uppercase border-t border-[#eee5dc] pt-2.5"
      style={{ ...SANS, letterSpacing: ".2em", color: "#85706c" }}
    >
      <span>Album Cetak Edisi Terbatas &mdash; {couple}</span>
      {right && <span className="font-semibold" style={{ color: MAROON }}>{right}</span>}
    </div>
  )
}

function CoverPage({ couple }: { couple: Couple }) {
  const [n1, n2] = couple.coupleName.split("&").map((s) => s.trim())
  return (
    <div className="kb-page relative overflow-hidden" style={{ backgroundColor: "#1a100c", padding: 0, minHeight: 1122 }}>
      {couple.coverUrl && (
        // eslint-disable-next-line @next/next/no-img-element
        <img alt="" src={couple.coverUrl} className="absolute inset-0 w-full h-full object-cover" />
      )}
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(180deg, rgba(16,9,7,.74) 0%, rgba(16,9,7,.14) 34%, rgba(16,9,7,.05) 56%, rgba(16,9,7,.45) 100%)",
          zIndex: 1,
        }}
      />
      <PageFrame dark />

      <div
        className="absolute flex items-center justify-between"
        style={{ top: 52, left: 56, right: 56, paddingBottom: 11, borderBottom: "1px solid rgba(255,255,255,.3)", zIndex: 4 }}
      >
        <Brand light />
        <span className="uppercase font-semibold" style={{ ...SANS, fontSize: 10.5, letterSpacing: ".22em", color: "rgba(251,247,239,.82)" }}>
          Buku Kenangan Tamu
        </span>
      </div>

      <div
        className="absolute text-center"
        style={{
          left: "50%",
          bottom: 64,
          transform: "translateX(-50%)",
          width: 640,
          padding: "32px 46px 28px",
          background: "#fcf8f1",
          border: "1px solid rgba(184,149,105,.55)",
          boxShadow: "0 32px 84px rgba(20,10,8,.46)",
          zIndex: 5,
        }}
      >
        <div className="absolute pointer-events-none" style={{ inset: 8, border: "1px solid rgba(184,149,105,.26)" }} />
        <span className="block mx-auto mb-3" style={{ width: 5, height: 5, background: GOLD, transform: "rotate(45deg)" }} />
        <p className="text-[9.5px] uppercase font-semibold" style={{ ...SANS, letterSpacing: ".4em", color: MAROON }}>The Wedding of</p>
        <h1 className="mt-2 leading-tight" style={{ ...SERIF, fontSize: 40, color: INK, fontWeight: 500 }}>
          {n1 || couple.coupleName}
          {n1 && n2 && (<> <span style={{ fontStyle: "italic", color: GOLD, fontWeight: 400, padding: "0 3px" }}>&amp;</span> {n2}</>)}
        </h1>
        <div className="mt-[15px]"><Divider width={182} /></div>
        {(couple.dateLabel || couple.venue) && (
          <div className="mt-[15px] flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1">
            {couple.dateLabel && (
              <span style={{ ...BODY, fontSize: 15.5, color: "#735955", lineHeight: 1.3 }}>{couple.dateLabel}</span>
            )}
            {couple.dateLabel && couple.venue && (
              <span aria-hidden="true" style={{ width: 4, height: 4, background: GOLD, transform: "rotate(45deg)", flexShrink: 0 }} />
            )}
            {couple.venue && (
              <span style={{ ...BODY, fontSize: 15.5, color: "#735955", lineHeight: 1.3 }}>{couple.venue}</span>
            )}
          </div>
        )}
        {couple.timeLabel && <p className="mt-1.5 text-[9.5px] uppercase font-semibold" style={{ ...SANS, letterSpacing: ".28em", color: MAROON }}>{couple.timeLabel}</p>}
      </div>
    </div>
  )
}

function EntryPage({
  entry,
  pageNo,
  pageTotal,
  coupleName,
  coupleInitials,
  photos,
  cols,
}: {
  entry: Entry
  pageNo: number
  pageTotal: number
  coupleName: string
  coupleInitials: string
  photos: Photo[]
  cols: 3 | 4
}) {
  const layoutCols = photos.length === 1 ? 1 : photos.length === 2 ? 2 : cols
  const singleMax = photos.length === 1 ? (photos[0].orientation === "landscape" ? 640 : 440) : undefined
  const pad = photos.length <= 2 ? 10 : cols === 4 ? 7 : 8
  return (
    <div className="kb-page relative overflow-hidden flex flex-col text-center" style={{ backgroundColor: PAPER, border: "1px solid #e8dfd5", padding: "40px 40px", minHeight: 1122 }}>
      <PageFrame />

      <div className="relative" style={{ zIndex: 10 }}>
        <Folio
          right={
            <span>
              Halaman {String(pageNo).padStart(2, "0")} <span style={{ color: GOLD }}>&bull;</span> Buku Kenangan Tamu
            </span>
          }
        />
      </div>

      <header className="relative flex flex-col items-center pt-[18px] pb-2.5" style={{ zIndex: 10 }}>
        <Emblem size={48} mono={coupleInitials} />
        <div className="mt-2.5 mb-3.5"><Divider width={150} /></div>
        <div
          className="w-full flex items-center gap-3.5 text-left p-3 px-4"
          style={{ backgroundColor: CREAM, border: "1px solid #ede3d8", borderRadius: 2 }}
        >
          <div
            className="w-[34px] h-[34px] rounded-full flex items-center justify-center shrink-0 text-white font-semibold"
            style={{ backgroundColor: MAROON, ...SERIF, fontSize: 15 }}
          >
            {(entry.name.trim()[0] || "T").toUpperCase()}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[8px] uppercase font-semibold" style={{ ...SANS, color: "#85706c", letterSpacing: ".2em" }}>Koleksi Kenangan Oleh</p>
            <p className="font-semibold leading-snug truncate" style={{ ...SERIF, fontSize: 16, color: INK }}>{entry.name}</p>
            {entry.message && (
              <p className="italic leading-snug line-clamp-2" style={{ ...BODY, fontSize: 12.5, color: "#665452" }}>&ldquo;{entry.message}&rdquo;</p>
            )}
          </div>
          <div className="self-stretch flex items-center pl-3.5 border-l" style={{ borderColor: "#e4d7cb" }}>
            <span className="text-[8px] uppercase font-bold" style={{ ...SANS, color: GOLD, letterSpacing: ".16em" }}>
              {displayCategory(entry.category) || "Tamu"}
            </span>
          </div>
        </div>
      </header>

      <section className="relative mt-1" style={{ zIndex: 10 }}>
        <div
          className="grid items-start w-full"
          style={{
            gridTemplateColumns: `repeat(${layoutCols}, minmax(0, 1fr))`,
            gap: layoutCols === 4 ? 14 : layoutCols === 2 ? 20 : layoutCols === 1 ? 0 : 16,
            maxWidth: singleMax,
            margin: singleMax ? "0 auto" : undefined,
          }}
        >
          {photos.map((photo, i) => {
            const span = layoutCols <= 2 ? 1 : photo.orientation === "landscape" ? 2 : 1
            const ratio = photo.orientation === "landscape" ? "3 / 2" : photo.orientation === "square" ? "1 / 1" : "3 / 4"
            return (
              <figure key={`${photo.url}-${i}`} className="m-0 min-w-0" style={{ gridColumn: `span ${span}` }}>
                <div className="bg-white border border-[#e4d7cb]" style={{ padding: pad, borderRadius: 2 }}>
                  <div
                    className="relative w-full overflow-hidden bg-[#f2efe9] border border-[#ece2d4]"
                    style={{ aspectRatio: ratio, borderRadius: 1 }}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={photo.url} alt={`Kenangan ${entry.name}`} className="absolute inset-0 w-full h-full object-cover" loading="lazy" />
                  </div>
                  {photo.source === "selfie" && (
                    <p className="mt-1.5 uppercase font-bold text-left" style={{ ...SANS, fontSize: 6.5, letterSpacing: ".22em", color: GOLD }}>Check-in</p>
                  )}
                  {photo.caption?.trim() && (
                    <p className="mt-1 leading-snug line-clamp-2 text-left" style={{ ...BODY, fontSize: 11.5, color: INK }}>{photo.caption.trim()}</p>
                  )}
                </div>
              </figure>
            )
          })}
        </div>
      </section>

      <div className="relative mt-auto pt-2" style={{ zIndex: 10 }}>
        <BottomBar couple={coupleName} right={`Halaman ${String(pageNo).padStart(2, "0")} dari ${String(pageTotal).padStart(2, "0")}`} />
      </div>
    </div>
  )
}

// Printable keepsake album: full-bleed cover + one landscape-aware page per
// batch of guest photos. Opened in a tab from the dashboard ("Buku Kenangan");
// the couple prints to PDF via the browser dialog — zero server cost.
export default function BukuPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const [couple, setCouple] = useState<Couple | null>(null)
  const [entries, setEntries] = useState<Entry[]>([])
  const [loading, setLoading] = useState(true)
  const [fontsReady, setFontsReady] = useState(false)
  const [error, setError] = useState("")

  // The book is a fixed desktop layout (820px) printed page-per-page. Phones
  // must not reflow it into a mobile column, so force a desktop viewport for
  // this route only; the root viewport is restored when the tab is left.
  useEffect(() => {
    if (typeof document === "undefined") return
    const meta = document.querySelector('meta[name="viewport"]')
    if (!meta) return
    const previous = meta.getAttribute("content") || ""
    meta.setAttribute("content", "width=900")
    return () => { meta.setAttribute("content", previous) }
  }, [])

  useEffect(() => {
    let dead = false
    try {
      const fonts = (document as unknown as { fonts?: { ready?: Promise<unknown> } }).fonts
      if (fonts?.ready) fonts.ready.then(() => { if (!dead) setFontsReady(true) }).catch(() => { if (!dead) setFontsReady(true) })
      else setFontsReady(true)
    } catch {
      setFontsReady(true)
    }
    ;(async () => {
      try {
        const all: { image_url: string; created_at: string; guest_id: string | null; device_id: string | null; uploader_name: string | null; category: string | null; caption: string | null; source: string | null; guests: { name: string; category: string; rsvp_message?: string | null } | null }[] = []
        let pageNo = 1
        for (;;) {
          const res = await fetch(`/api/guest-photos?wedding_profile_id=${id}&page=${pageNo}`)
          if (!res.ok) throw new Error("Gagal memuat foto")
          const data = await res.json()
          all.push(...(data.photos || []))
          if (!data.has_more) break
          pageNo += 1
        }
        const usable = all.filter((p) => p.image_url)
        const buckets = new Map<string, Entry>()
        for (const p of usable) {
          const key = p.guest_id ? `g:${p.guest_id}` : `d:${p.device_id || ""}`
          const name = p.uploader_name || p.guests?.name || "Tamu"
          if (!buckets.has(key)) {
            buckets.set(key, { key, name, category: p.category || p.guests?.category || null, message: null, photos: [] })
          }
          const bk = buckets.get(key)!
          const rsvpMsg = (p.guests?.rsvp_message || "").trim()
          if (!bk.message && rsvpMsg) bk.message = rsvpMsg
          bk.photos.push({
            url: p.image_url,
            caption: p.caption || null,
            created_at: p.created_at,
            source: p.source || null,
            orientation: "portrait",
          })
        }
        const list = [...buckets.values()]
          .map((b) => ({ ...b, photos: [...b.photos].sort((a, c) => a.created_at.localeCompare(c.created_at)) }))
          .sort((a, b) => (a.photos[0]?.created_at || "").localeCompare(b.photos[0]?.created_at || ""))
        if (dead) return
        if (list.length === 0) {
          setError("Belum ada foto untuk dibukukan")
          return
        }

        let setup: { gallery_couple_name?: string; date_label?: string; start_label?: string; end_label?: string; gallery_photo_url?: string } | null = null
        let dashProfile: { bride_name?: string; groom_name?: string; bride_full_name?: string | null; groom_full_name?: string | null; couple_initials?: string | null; estimated_wedding_date?: string | null; sessions?: { venue?: string; date?: string }[] | null } | null = null
        try {
          const [sres, dres] = await Promise.all([
            fetch(`/api/dashboard/${id}/gallery-setup`),
            fetch(`/api/dashboard/${id}`),
          ])
          if (sres.ok) setup = (await sres.json()).setup || null
          if (dres.ok) dashProfile = (await dres.json()).profile || null
        } catch {}

        // Measure every photo before building pages so the grid can choose
        // portrait/landscape slots without ever cropping a group photo.
        await Promise.all(
          list.flatMap((entry) =>
            entry.photos.map(async (photo) => {
              photo.orientation = await measurePhoto(photo.url)
            })
          )
        )
        if (dead) return

        // Cover photo follows the same fallback as the invitation and the
        // dashboard box: stored upload, then editor cover, then the default
        // couple image (local public asset — never an empty frame).
        const prefillPhoto =
          !(setup as { gallery_photo_url?: string } | null)?.gallery_photo_url &&
          (setup as { prefill?: { photo_url?: string | null } } | null)?.prefill?.photo_url?.startsWith("http")
            ? (setup as { prefill?: { photo_url?: string } }).prefill!.photo_url as string
            : ""
        const coverUrl =
          (setup as { gallery_photo_url?: string } | null)?.gallery_photo_url ||
          prefillPhoto ||
          ASSETS.defaults.couple
        const coupleName =
          setup?.gallery_couple_name ||
          (dashProfile ? resolveCoupleName(dashProfile) : "") ||
          "Mempelai"
        const venue = dashProfile?.sessions?.[0]?.venue || ""
        // Cover date follows the editor's "Tanggal Acara" under Sampul
        // (estimated_wedding_date); gallery_start_at is only a last-resort
        // fallback for standalone Galeri profiles without invitation data.
        const dateLabel =
          formatEventDate(dashProfile?.estimated_wedding_date) ||
          formatEventDate(dashProfile?.sessions?.[0]?.date) ||
          setup?.date_label ||
          ""
        const editorInitials = (dashProfile?.couple_initials || "").trim()
        setCouple({
          coupleName,
          initials: editorInitials || initialsOf(coupleName),
          dateLabel,
          timeLabel:
            (setup as { start_label?: string; end_label?: string } | null)?.start_label && (setup as { start_label?: string; end_label?: string } | null)?.end_label
              ? `${(setup as { start_label?: string }).start_label!.replace(":", ".")} – ${(setup as { end_label?: string }).end_label!.replace(":", ".")} WIB`
              : (setup as { start_label?: string } | null)?.start_label
                ? `${(setup as { start_label?: string }).start_label!.replace(":", ".")} WIB`
                : "",
          venue,
          coverUrl,
        })
        setEntries(list)
      } catch (err) {
        if (!dead) setError(err instanceof Error ? err.message : "Gagal memuat data.")
      } finally {
        if (!dead) setLoading(false)
      }
    })()
    return () => { dead = true }
  }, [id])

  const chunks = useMemo(
    () => entries.flatMap((entry) => paginateEntry(entry).map((page) => ({ entry, ...page }))),
    [entries]
  )
  const pageTotal = chunks.length + 1

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-[#4f1519] border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="kb-outer min-h-screen bg-[#f2efe9] py-8 overflow-x-auto" style={SANS}>
      <style>{`
        @media print {
          .no-print { display: none !important; }
          body { background: #fff !important; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
          .kb-outer { overflow: visible !important; padding: 0 !important; background: #fff !important; min-height: 0 !important; }
          .kb-book { width: 100% !important; min-width: 0 !important; max-width: 100% !important; padding: 0 !important; gap: 0 !important; }
          .kb-book > div { break-after: auto !important; break-inside: avoid !important; }
          .kb-page { box-shadow: none !important; margin: 0 auto !important; width: 793px !important; max-width: 793px !important; min-width: 793px !important; min-height: 1122px !important; overflow: hidden !important; -webkit-print-color-adjust: exact; print-color-adjust: exact; break-inside: avoid; page-break-after: always; zoom: 1; }
          .kb-book > div:last-child .kb-page { page-break-after: auto !important; break-after: auto !important; }
        }
        @page { size: A4 portrait; margin: 0; }
      `}</style>

      <div className="no-print w-[793px] min-w-[793px] max-w-[793px] mx-auto px-6 mb-6 flex items-center justify-between gap-3">
        <button
          onClick={() => window.history.back()}
          className="flex items-center gap-1.5 text-[12px] font-semibold uppercase tracking-widest text-[#6b2b2d]"
        >
          <span className="material-symbols-outlined text-[18px]">arrow_back</span>
          Kembali
        </button>
        <div className="flex items-center gap-2">
          {couple && (
            <span className="flex flex-col items-end">
              <span className="text-[12px] text-[#444841]">
                {couple.coupleName} • {chunks.reduce((s, c) => s + c.photos.length, 0)} foto • {pageTotal} halaman
              </span>
              <span className="text-[9px] text-[#85706c]">Di dialog cetak: Margin None · Header/footer off</span>
            </span>
          )}
          <button
            onClick={() => window.print()}
            disabled={loading || !fontsReady || chunks.length === 0}
            className="flex items-center gap-2 px-6 py-2.5 rounded-full text-white text-[12px] font-semibold uppercase tracking-widest disabled:opacity-50"
            style={{ backgroundColor: "#4f1519" }}
          >
            <span className="material-symbols-outlined text-[18px]">print</span>
            {!fontsReady ? "Menyiapkan..." : "Cetak / Simpan PDF"}
          </button>
        </div>
      </div>

      {error || chunks.length === 0 ? (
        <p className="text-center text-sm text-[#444841] px-6">{error || "Belum ada foto untuk dibukukan"}</p>
      ) : (
        couple && (
          <div className="kb-book mx-auto flex flex-col gap-10 items-center pb-10" style={{ width: 793, minWidth: 793, maxWidth: 793 }}>
            <div className="w-full" style={{ breakInside: "avoid", breakAfter: "page" }}>
              <CoverPage couple={couple} />
            </div>
            {chunks.map((c, i) => (
              <div key={`${c.entry.key}-${i}`} className="w-full" style={{ breakInside: "avoid", breakAfter: i === chunks.length - 1 ? "auto" : "page" }}>
                <EntryPage
                  entry={c.entry}
                  pageNo={i + 2}
                  pageTotal={pageTotal}
                  coupleName={couple.coupleName}
                  coupleInitials={couple.initials}
                  photos={c.photos}
                  cols={c.cols}
                />
              </div>
            ))}
          </div>
        )
      )}
    </div>
  )
}
