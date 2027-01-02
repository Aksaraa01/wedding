"use client"

import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react"
import type { TemplateProps } from "@/types/template"
import { ASSETS } from "@/lib/assets"
import InvitationOverlay from "@/components/InvitationOverlay"
import BrandFooterMark from "@/components/templates/shared/BrandFooterMark"
import AutoplayYouTube from "@/components/templates/shared/AutoplayYouTube"
import { copyPlainText } from "@/lib/clipboard"
import { flattenPhotos, gcalLink, videoSource } from "../shared/lib"
import { formatDate, formatIdDate } from "@/lib/formatDate"
import { normalizeLanguage, t, tf } from "@/lib/i18n"
import { brandWhatsapp } from "@/lib/brandContact"
import Wishes, { type WishesCopy } from "./Wishes"
import {
  AM_ART,
  AM_CALENDAR_INNER,
  AM_MUSIC,
  AM_PLAQUE_INNER,
  AM_RATIO,
  AM_RED_BAND_SLICE,
} from "./assets"
import {
  AM,
  AM_CARD,
  AM_FONT,
  AM_SHADOW,
  amBody,
  amCaps,
  amPaper,
  amPill,
  amScript,
  amSlap,
} from "./styles"
import "./adat-mandailing.css"

type Lang = "id" | "en"
type Tone = "ivory" | "blush" | "red"

const pad2 = (n: number) => String(n).padStart(2, "0")

function toIsoDate(value?: string | null): string {
  if (!value) return ""
  const raw = String(value).trim()
  const m = raw.match(/^(\d{4})-(\d{2})-(\d{2})/)
  return m ? m[0] : ""
}

function longDate(value: string | undefined, lang: Lang): string {
  const iso = toIsoDate(value)
  return iso ? formatDate(iso, lang) : ""
}

function shortDate(value: string | undefined, lang: Lang): string {
  const iso = toIsoDate(value)
  return iso ? formatIdDate(iso, lang) : ""
}

function dayName(value: string | undefined, lang: Lang): string {
  const iso = toIsoDate(value)
  if (!iso) return ""
  return formatDate(iso, lang).split(",")[0] || ""
}

function dayNum(value: string | undefined): string {
  const iso = toIsoDate(value)
  return iso ? String(Number(iso.slice(8, 10))) : ""
}

function monthYear(value: string | undefined, lang: Lang): string {
  const iso = toIsoDate(value)
  if (!iso) return ""
  return formatIdDate(iso, lang).split(" ").slice(1).join(" ")
}

const MONTHS: Record<Lang, string[]> = {
  id: ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"],
  en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
}

// The reference prints the milestone month ("FEBRUARI 2020"); our profile
// stores an optional `stories[].year` string (plain "2024" or "2024-02").
function storyWhenLabel(value: string, lang: Lang): string {
  const raw = (value || "").trim()
  const m = raw.match(/^(\d{4})-(\d{2})$/)
  if (!m) return raw
  const month = MONTHS[lang][Number(m[2]) - 1]
  return month ? `${month} ${m[1]}` : raw
}

function youtubeIdOf(src?: string): string {
  const m = (src || "").match(/youtube\.com\/embed\/([A-Za-z0-9_-]{11})/)
  return m ? m[1] : ""
}

// Inline film: muted autoplay once the frame is actually in the viewport.
// YouTube goes through the shared IFrame-API player (playOnView mutes, plays on
// enter and pauses on leave); a direct upload plays/pauses on the same
// intersection; any other embed mounts only when it comes into view.
function InlineFilm({ src, kind, poster, title, youtubeId }: { src: string; kind: "file" | "embed"; poster?: string; title: string; youtubeId?: string }) {
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const hostRef = useRef<HTMLDivElement | null>(null)
  const [inView, setInView] = useState(false)

  useEffect(() => {
    if (kind === "embed" && youtubeId) return
    const node = kind === "file" ? videoRef.current : hostRef.current
    if (!node || typeof IntersectionObserver === "undefined") {
      if (node) {
        setInView(true)
        if (node instanceof HTMLVideoElement) {
          node.muted = true
          void node.play().catch(() => {})
        }
      }
      return
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          setInView(entry.isIntersecting)
          if (node instanceof HTMLVideoElement) {
            try {
              if (entry.isIntersecting) {
                node.muted = true
                void node.play().catch(() => {})
              } else {
                node.pause()
              }
            } catch {
              /* ignore */
            }
          }
        }
      },
      { threshold: 0.35 }
    )
    io.observe(node)
    return () => io.disconnect()
  }, [kind, youtubeId])

  if (kind === "embed" && youtubeId) {
    return (
      <div className="am-film">
        <AutoplayYouTube videoId={youtubeId} title={title} controls autoplay playOnView />
      </div>
    )
  }
  if (kind === "file") {
    return (
      <div className="am-film">
        <video
          ref={videoRef}
          src={src}
          poster={poster || undefined}
          controls
          muted
          loop
          playsInline
          preload="metadata"
          style={{ display: "block", width: "100%", height: "100%", objectFit: "cover", background: "#000" }}
        />
      </div>
    )
  }
  return (
    <div ref={hostRef} className="am-film">
      {inView ? (
        <iframe
          src={src}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
        />
      ) : (
        poster && <img src={poster} alt="" aria-hidden="true" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      )}
    </div>
  )
}

// The location line under the welcome venue: the reference prints a city, our
// profile stores a free-form address, so take the last locality segment and
// drop the postal code.
function cityFromAddress(address?: string): string {
  const parts = (address || "")
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean)
  for (let i = parts.length - 1; i >= 0; i--) {
    const cleaned = parts[i].replace(/\b\d{5}\b/g, "").trim()
    if (!cleaned) continue
    if (/^(jl\.?|jalan|rt|rw|no\.?|blok|kel\.?|kec\.?|desa|kelurahan|kecamatan)\b/i.test(cleaned)) continue
    return cleaned
  }
  return ""
}

function useCountdown(iso: string) {
  const target = useMemo(() => {
    if (!iso) return null
    const d = new Date(`${iso}T00:00:00`)
    return isNaN(d.getTime()) ? null : d
  }, [iso])
  const [now, setNow] = useState<number | null>(null)
  useEffect(() => {
    if (!target) return
    setNow(Date.now())
    const id = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(id)
  }, [target])
  if (!target || now === null) return null
  const diff = Math.max(0, target.getTime() - now)
  return {
    d: String(Math.floor(diff / 86400000)),
    h: pad2(Math.floor((diff % 86400000) / 3600000)),
    m: pad2(Math.floor((diff % 3600000) / 60000)),
    s: pad2(Math.floor((diff % 60000) / 1000)),
    over: target.getTime() <= now,
  }
}

function useReveal(opened: boolean, rootRef: React.RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    if (!opened) return
    const root = rootRef.current
    if (!root) return
    const revealAll = () => {
      root.querySelectorAll<HTMLElement>("[data-reveal]").forEach((el) => el.setAttribute("data-seen", ""))
    }
    const reduced =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    if (reduced || typeof IntersectionObserver === "undefined") {
      revealAll()
      const mo = new MutationObserver(revealAll)
      mo.observe(root, { childList: true, subtree: true })
      return () => mo.disconnect()
    }
    const items = Array.from(root.querySelectorAll<HTMLElement>("[data-reveal]"))
    if (!items.length) return
    let seenAny = false
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          seenAny = true
          const all = Array.from(root.querySelectorAll<HTMLElement>("[data-reveal]"))
          const index = all.indexOf(entry.target as HTMLElement)
          if (index < 0) {
            entry.target.setAttribute("data-seen", "")
            continue
          }
          let k = 0
          all.slice(0, index + 1).forEach((el) => {
            if (el.hasAttribute("data-seen")) return
            el.style.setProperty("--reveal-delay", `${200 * Math.min(k, 9)}ms`)
            el.setAttribute("data-seen", "")
            io.unobserve(el)
            k++
          })
        }
      },
      { rootMargin: "0px 0px -12% 0px", threshold: 0.08 }
    )
    const observe = (el: Element) => {
      if (!el.hasAttribute("data-seen")) io.observe(el)
    }
    items.forEach(observe)
    const mo = new MutationObserver((records) => {
      for (const rec of records) {
        for (const node of Array.from(rec.addedNodes)) {
          if (!(node instanceof HTMLElement)) continue
          if (node.matches("[data-reveal]")) observe(node)
          node.querySelectorAll("[data-reveal]").forEach(observe)
        }
      }
    })
    mo.observe(root, { childList: true, subtree: true })
    const fallback = window.setTimeout(() => {
      if (!seenAny) {
        revealAll()
        io.disconnect()
      }
    }, 1600)
    return () => {
      window.clearTimeout(fallback)
      mo.disconnect()
      io.disconnect()
    }
  }, [opened, rootRef])
}

// ── Presentational helpers ported from the reference ────────────────────────

function Scene({ children, tone }: { children?: ReactNode; tone?: "ivory" | "blush" }) {
  const rgb = tone === "blush" ? "242,221,206" : "243,231,209"
  return (
    <span
      data-scene
      aria-hidden="true"
      style={{ position: "absolute", inset: 0, display: "block", zIndex: 0, pointerEvents: "none", overflow: "clip" }}
    >
      {children}
      {tone && (
        <span
          style={{
            position: "absolute",
            inset: 0,
            background: `linear-gradient(180deg, rgba(${rgb},0) 0, rgba(${rgb},.5) 18%, rgba(${rgb},.5) 82%, rgba(${rgb},0) 100%)`,
          }}
        />
      )}
    </span>
  )
}

type OrnProps = {
  kind: "sway" | "hang" | "piece"
  src: string
  style: CSSProperties
  loop?: string
  origin?: string
  flip?: boolean
  rotate?: number
}

function Orn({ kind, src, style, loop, origin, flip, rotate }: OrnProps) {
  return (
    <span data-orn={kind} style={{ position: "absolute", display: "block", pointerEvents: "none", ...style }}>
      <span style={{ display: "block", rotate: rotate ? `${rotate}deg` : undefined, scale: flip ? "-1 1" : undefined }}>
        <img
          src={src}
          alt=""
          draggable={false}
          style={{
            display: "block",
            width: "100%",
            height: "auto",
            maxWidth: "none",
            transformOrigin: origin,
            animation: loop ? `${loop} ease-in-out infinite alternate` : undefined,
          }}
        />
      </span>
    </span>
  )
}

function Spray({ n, bottom = -10 }: { n: number; bottom?: number }) {
  const flip = n % 2 === 1
  return (
    <Orn
      kind="sway"
      src={AM_ART.betelSpray}
      origin={flip ? "0% 100%" : "100% 100%"}
      loop={`md-sway ${14 + (n % 3)}s`}
      flip={flip}
      rotate={flip ? 14 : -14}
      style={{ bottom, [flip ? "left" : "right"]: -64, width: 190, opacity: 0.9 }}
    />
  )
}

function Edge({ tone }: { tone: "ivory" | "blush" }) {
  const fill = tone === "ivory" ? AM.ivory : AM.blush
  const svg =
    "<svg xmlns='http://www.w3.org/2000/svg' width='26' height='14' viewBox='0 0 26 14'>" +
    `<path d='M0 14 L13 2 L26 14 Z' fill='${fill}'/>` +
    `<path d='M1.5 13.2 L13 3.2 L24.5 13.2' fill='none' stroke='${AM.red}' stroke-opacity='.75' stroke-width='1.3' stroke-dasharray='2.4 2.2' stroke-linecap='round'/>` +
    `<rect x='11.4' y='7.6' width='3.2' height='3.2' transform='rotate(45 13 9.2)' fill='${AM.gold}'/>` +
    "</svg>"
  return (
    <span
      aria-hidden="true"
      data-edge
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: -13,
        height: 14,
        zIndex: 3,
        pointerEvents: "none",
        backgroundImage: `url("data:image/svg+xml,${encodeURIComponent(svg)}")`,
        backgroundSize: "26px 14px",
        backgroundRepeat: "repeat-x",
        backgroundPosition: "50% 0",
      }}
    />
  )
}

function Dia({ size = 10, color = AM.red, style }: { size?: number; color?: string; style?: CSSProperties }) {
  return (
    <span
      aria-hidden="true"
      style={{ display: "inline-block", width: size, height: size, background: color, rotate: "45deg", flex: "none", ...style }}
    />
  )
}

function Twinkle({ side, top, n = 0 }: { side: "left" | "right"; top: string | number; n?: number }) {
  const dots: [number, number, number, string][] = [
    [0, 0, 9, AM.gold],
    [16, 18, 6, AM.red],
    [4, 34, 5, AM.gold],
  ]
  return (
    <span aria-hidden="true" style={{ position: "absolute", [side]: 14, top, width: 26, height: 42, display: "block" }}>
      {dots.map(([left, dotTop, size, color], index) => (
        <span
          key={index}
          className="md-twinkle"
          style={{
            position: "absolute",
            [side]: left,
            top: dotTop,
            width: size,
            height: size,
            background: color,
            rotate: "45deg",
            animationDelay: `${-(((3 * n + index) % 7) * 0.9)}s`,
          }}
        />
      ))}
    </span>
  )
}

function DiaGroup({ style }: { style?: CSSProperties }) {
  return (
    <span aria-hidden="true" style={{ display: "inline-flex", alignItems: "center", gap: 7, ...style }}>
      <Dia size={6} color={AM.red} />
      <Dia size={9} color={AM.gold} />
      <Dia size={6} color={AM.red} />
    </span>
  )
}

function Plaque({
  width = 230,
  children,
  className,
  style,
}: {
  width?: number
  children?: ReactNode
  className?: string
  style?: CSSProperties
}) {
  return (
    <div
      className={className}
      style={{ position: "relative", width, maxWidth: "100%", aspectRatio: String(AM_RATIO.plaque), margin: "0 auto", ...style }}
    >
      <img
        src={AM_ART.plaque}
        alt=""
        aria-hidden="true"
        draggable={false}
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", maxWidth: "none" }}
      />
      <div
        style={{
          position: "absolute",
          left: `${100 * AM_PLAQUE_INNER.left}%`,
          right: `${(1 - AM_PLAQUE_INNER.right) * 100}%`,
          top: `${100 * AM_PLAQUE_INNER.top}%`,
          bottom: `${(1 - AM_PLAQUE_INNER.bottom) * 100}%`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {children}
      </div>
    </div>
  )
}

function Divider({ width = 210, style, className }: { width?: number; style?: CSSProperties; className?: string }) {
  return (
    <img
      src={AM_ART.betelDivider}
      alt=""
      aria-hidden="true"
      draggable={false}
      className={className}
      style={{ display: "block", width, maxWidth: "100%", aspectRatio: String(AM_RATIO.betelDivider), height: "auto", margin: "10px auto 0", ...style }}
    />
  )
}

// Single-line title: keeps the reference typeface but shrinks the font only as
// far as needed to keep the whole heading on one line at any viewport width.
function FitLine({
  as = "span",
  text,
  size,
  color = AM.ink,
  weight = 600,
  lh = 1.1,
  className,
  style,
  wrapStyle,
  allowWrap = false,
}: {
  as?: "h2" | "p" | "span"
  text: string
  size: number
  color?: string
  weight?: number
  lh?: number
  className?: string
  style?: CSSProperties
  wrapStyle?: CSSProperties
  allowWrap?: boolean
}) {
  const wrapRef = useRef<HTMLSpanElement | null>(null)
  const probeRef = useRef<HTMLSpanElement | null>(null)
  const [fs, setFs] = useState(size)
  const [wrapped, setWrapped] = useState(false)

  useEffect(() => {
    const wrap = wrapRef.current
    const probe = probeRef.current
    if (!wrap || !probe) return
    let cancelled = false
    const measure = () => {
      if (cancelled) return
      const avail = wrap.clientWidth
      const natural = probe.getBoundingClientRect().width
      if (!avail || !natural) return
      const fit = Math.min(1, avail / natural)
      const ideal = Math.floor(size * fit)
      const minFs = Math.max(12, Math.round(size * 0.5))
      // With allowWrap, long titles shrink to fit one line down to a readable
      // floor (half the base size, at least 12px) and only wrap if even that
      // floor cannot fit on one line — never overflow to the left.
      if (allowWrap && ideal < minFs) {
        setWrapped(true)
        setFs((current) => (current === minFs ? current : minFs))
        return
      }
      setWrapped(false)
      const floor = allowWrap ? minFs : Math.max(Math.floor(size * 0.55), 12)
      const next = Math.max(floor, Math.min(size, ideal))
      setFs((current) => (current === next ? current : next))
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(wrap)
    document.fonts?.ready.then(measure).catch(() => {})
    window.addEventListener("resize", measure)
    return () => {
      cancelled = true
      ro.disconnect()
      window.removeEventListener("resize", measure)
    }
  }, [text, size, weight, allowWrap])

  const Tag = as
  return (
    <span ref={wrapRef} style={{ display: "block", position: "relative", width: "100%", ...wrapStyle }}>
      <span
        ref={probeRef}
        aria-hidden="true"
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          display: "inline-block",
          visibility: "hidden",
          pointerEvents: "none",
          whiteSpace: "nowrap",
          ...amScript(size, color, weight, lh),
        }}
      >
        {text}
      </span>
      <Tag
        className={className}
        style={{
          margin: 0,
          ...(wrapped
            ? { whiteSpace: "normal", overflowWrap: "anywhere", textWrap: "balance" }
            : { whiteSpace: "nowrap" }),
          ...amScript(fs, color, weight, lh),
          ...style,
        }}
      >
        {text}
      </Tag>
    </span>
  )
}

function Heading({
  value,
  intro,
  n,
  eyebrow,
  size = 38,
  onRed = false,
}: {
  value: string
  intro?: string
  n: number
  eyebrow?: string
  size?: number
  onRed?: boolean
}) {
  return (
    <>
      <div data-reveal className="md-head" style={{ textAlign: "center" }}>
        {eyebrow ? (
          <Plaque width={230} className="md-unroll" style={{ marginBottom: 12 }}>
            <span style={{ ...amCaps(10.5, 0.22, AM.redInk), whiteSpace: "nowrap" }}>{eyebrow}</span>
          </Plaque>
        ) : (
          <img
            src={AM_ART.songketTab}
            alt=""
            aria-hidden="true"
            draggable={false}
            className="md-unroll"
            style={{
              display: "block",
              width: 92,
              maxWidth: "none",
              height: "auto",
              margin: "0 auto 12px",
              rotate: n % 2 ? "2deg" : "-2deg",
            }}
          />
        )}
        <FitLine as="h2" className="md-write" text={value} size={size} color={onRed ? AM.creamInk : AM.ink} lh={1.1} />
        <Divider className="md-draw" />
      </div>
      {intro && (
        <div data-reveal style={{ textAlign: "center" }}>
          <p
            style={{
              margin: "16px auto 0",
              maxWidth: 318,
              ...amBody(15, onRed ? AM.creamSoft : AM.inkSoft, 1.7),
              textWrap: "pretty",
            }}
          >
            {intro}
          </p>
        </div>
      )}
    </>
  )
}

function Photo({
  src,
  style,
  alt,
  eager,
  fit = "cover",
}: {
  src?: string
  style?: CSSProperties
  alt?: string
  eager?: boolean
  fit?: "cover" | "contain"
}) {
  if (!src) return <div style={{ ...style, background: AM.placeholder }} />
  return (
    <div style={{ overflow: "clip", background: AM.placeholder, ...style }}>
      <img
        src={src}
        alt={alt || ""}
        loading={eager ? "eager" : "lazy"}
        decoding="async"
        style={{ display: "block", width: "100%", height: "100%", maxWidth: "none", objectFit: fit }}
      />
    </div>
  )
}

type Width = number | string

function PrintFrame({
  children,
  width,
  tilt = 0,
  hold = "top",
  lip = 12,
  flower = false,
  style,
}: {
  children?: ReactNode
  width: Width
  tilt?: number
  hold?: "top" | "none" | "tl" | "tr" | "corners"
  lip?: number
  flower?: boolean
  style?: CSSProperties
}) {
  const tape = (key: string, pos: CSSProperties, degrees: number, w = 84) => (
    <img
      key={key}
      src={AM_ART.songketTab}
      alt=""
      aria-hidden="true"
      draggable={false}
      className="md-tape"
      style={{
        position: "absolute",
        zIndex: 3,
        width: w,
        maxWidth: "none",
        height: "auto",
        rotate: `${degrees}deg`,
        filter: "drop-shadow(0 2px 2px rgba(46,26,20,.22))",
        ...pos,
      }}
    />
  )
  return (
    <div style={{ position: "relative", width, maxWidth: "100%", margin: "0 auto", ...style }}>
      <div
        style={{
          position: "relative",
          rotate: tilt ? `${tilt}deg` : undefined,
          background: AM.card,
          padding: `9px 9px ${lip}px`,
          border: `2.4px solid ${AM.red}`,
          boxShadow: `inset 0 0 0 4px ${AM.card}, inset 0 0 0 5.4px ${AM.gold}, ${AM_SHADOW}`,
        }}
      >
        <div style={{ position: "relative" }}>{children}</div>
        {hold === "top" && tape("top", { left: "50%", top: -12, marginLeft: -42 }, -2)}
        {(hold === "tl" || hold === "corners") && tape("tl", { left: -26, top: 6 }, -38, 74)}
        {(hold === "tr" || hold === "corners") && tape("tr", { right: -26, top: 6 }, 38, 74)}
        {flower && (
          <img
            src={AM_ART.cornerFlower}
            alt=""
            aria-hidden="true"
            draggable={false}
            className="md-flower"
            style={{ position: "absolute", zIndex: 3, left: -16, bottom: -16, width: 62, maxWidth: "none", height: "auto" }}
          />
        )}
      </div>
    </div>
  )
}

function Frame({ children, width, style }: { children?: ReactNode; width: Width; style?: CSSProperties }) {
  return (
    <div style={{ position: "relative", width, maxWidth: "100%", margin: "0 auto", paddingTop: 14, paddingBottom: 14, ...style }}>
      <div
        style={{
          position: "relative",
          background: AM.card,
          padding: 8,
          border: `2.6px solid ${AM.red}`,
          boxShadow: `inset 0 0 0 4.6px ${AM.card}, inset 0 0 0 6.2px ${AM.gold}, ${AM_SHADOW}`,
        }}
      >
        <div style={{ position: "relative" }}>{children}</div>
        <img
          src={AM_ART.frameStrip}
          alt=""
          aria-hidden="true"
          draggable={false}
          style={{ position: "absolute", zIndex: 3, left: "50%", bottom: -14, width: 112, marginLeft: -56, maxWidth: "none", height: "auto", pointerEvents: "none" }}
        />
      </div>
    </div>
  )
}

function Figure({ src, height, ratio, className }: { src: string; height: number; ratio: number; className?: string }) {
  return (
    <div className={className} style={{ position: "relative", width: "fit-content", margin: "0 auto" }}>
      <span
        aria-hidden="true"
        style={{
          position: "absolute",
          left: "50%",
          bottom: -4,
          width: height * ratio * 1.25,
          height: 16,
          marginLeft: -(height * ratio * 1.25) / 2,
          background: "radial-gradient(closest-side, rgba(46,26,20,.18), rgba(46,26,20,0))",
        }}
      />
      <img
        src={src}
        alt=""
        aria-hidden="true"
        draggable={false}
        style={{ position: "relative", display: "block", height, width: height * ratio, maxWidth: "none" }}
      />
    </div>
  )
}

function Band({
  band,
  section,
  tone,
  n,
  scene,
  children,
  style,
  edge = true,
  corners = true,
}: {
  band: string
  section: string
  tone: Tone
  n: number
  scene?: ReactNode
  children: ReactNode
  style?: CSSProperties
  edge?: boolean
  corners?: boolean
}) {
  if (tone === "red") {
    return (
      <section
        data-band={band}
        data-section={section}
        style={{ position: "relative", overflowX: "clip", isolation: "isolate", padding: "78px 38px 64px", background: AM.redDeep, ...style }}
      >
        <Scene>
          <span
            aria-hidden="true"
            style={{
              position: "absolute",
              inset: 0,
              boxSizing: "border-box",
              borderStyle: "solid",
              borderWidth: "28px 30px",
              borderImageSource: `url(${AM_ART.redBand})`,
              borderImageSlice: `${AM_RED_BAND_SLICE.top} ${AM_RED_BAND_SLICE.side} fill`,
              borderImageWidth: "28px 30px",
              borderImageRepeat: "stretch round",
            }}
          />
          {scene}
        </Scene>
        <div style={{ position: "relative", zIndex: 1 }}>{children}</div>
      </section>
    )
  }
  return (
    <section
      data-band={band}
      data-section={section}
      style={{ position: "relative", overflowX: "clip", isolation: "isolate", padding: "88px 28px 86px", ...amPaper(tone), ...style }}
    >
      <Scene tone={tone}>
        {corners && <Spray n={n} />}
        {scene}
      </Scene>
      {edge && <Edge tone={tone} />}
      <div style={{ position: "relative", zIndex: 1 }}>{children}</div>
    </section>
  )
}

const GALLERY_SHAPES: Record<"arch" | "round", { outer: string; inner: string }> = {
  arch: { outer: "999px 999px 12px 12px", inner: "999px 999px 6px 6px" },
  round: { outer: "22px", inner: "14px" },
}

const GALLERY_TILES: { shape: "arch" | "round"; ratio: string; tilt: number }[] = [
  { shape: "arch", ratio: "4 / 5", tilt: -1.5 },
  { shape: "round", ratio: "1 / 1", tilt: 1.5 },
  { shape: "round", ratio: "1 / 1", tilt: -1.5 },
  { shape: "arch", ratio: "4 / 5", tilt: 1.5 },
]

type NaturalSizes = Record<string, { w: number; h: number }>

function isLandscapePhoto(url: string, sizes: NaturalSizes): boolean {
  const s = sizes[url]
  return !!s && s.w > s.h
}

function naturalAspect(url: string, sizes: NaturalSizes): string | undefined {
  const s = sizes[url]
  return s ? `${s.w} / ${s.h}` : undefined
}

// Vertical step route connecting the story dots, mirroring the reference:
// a dotted gold base, a red ink line drawn progressively from the viewport
// centre while scrolling, a flower riding the ink tip, and diamonds turning
// solid once the ink passes them.
type StoryGeo = {
  w: number
  h: number
  d: string
  len: number
  maxY: number[]
  dotLens: number[]
}

function StoryRoute() {
  const wrapRef = useRef<HTMLDivElement | null>(null)
  const inkRef = useRef<SVGPathElement | null>(null)
  const tipRef = useRef<SVGGElement | null>(null)
  const [geo, setGeo] = useState<StoryGeo | null>(null)

  useEffect(() => {
    const wrap = wrapRef.current
    const story = wrap?.parentElement
    if (!wrap || !story) return
    let cancelled = false
    const measure = () => {
      if (cancelled) return
      const box = story.getBoundingClientRect()
      const rows = Array.from(story.querySelectorAll<HTMLElement>("[data-story-dot]")).map((dot) => {
        const d = dot.getBoundingClientRect()
        const row = dot.closest<HTMLElement>("[data-story-row]")
        const r = row ? row.getBoundingClientRect() : d
        return { x: d.left + d.width / 2 - box.left, y: d.top + d.height / 2 - box.top, foot: r.bottom - box.top }
      })
      if (rows.length < 2) {
        setGeo(null)
        return
      }
      const parts: string[] = []
      for (let i = 0; i < rows.length - 1; i += 1) {
        const a = rows[i]
        const b = rows[i + 1]
        const c = a.y
        const r = b.y
        if (r - c < 12) continue
        const dir = b.x > a.x ? 1 : -1
        const mid = Math.max(c + 26, Math.min(a.foot + 16, r - 26))
        const bend = Math.max(0, Math.min(18, Math.abs(b.x - a.x) / 2, mid - c, r - mid))
        const lead = parts.length ? "" : `M ${a.x} ${c} `
        parts.push(
          `${lead}L ${a.x} ${mid - bend} Q ${a.x} ${mid}, ${a.x + dir * bend} ${mid} L ${b.x - dir * bend} ${mid} Q ${b.x} ${mid}, ${b.x} ${mid + bend} L ${b.x} ${r}`
        )
      }
      const d = parts.join(" ")
      if (!d) {
        setGeo(null)
        return
      }
      const probe = document.createElementNS("http://www.w3.org/2000/svg", "path")
      probe.setAttribute("d", d)
      const len = probe.getTotalLength()
      if (!Number.isFinite(len) || len <= 0) {
        setGeo(null)
        return
      }
      const maxY: number[] = []
      for (let t = 0; t <= 240; t += 1) {
        const y = probe.getPointAtLength((len * t) / 240).y
        maxY.push(t ? Math.max(maxY[t - 1], y) : y)
      }
      const dotLens = rows.map((dot) => {
        let best = 0
        let bestDist = Infinity
        for (let c = 0; c <= 600; c += 1) {
          const p = probe.getPointAtLength((len * c) / 600)
          const dist = (p.x - dot.x) ** 2 + (p.y - dot.y) ** 2
          if (dist < bestDist) {
            bestDist = dist
            best = (len * c) / 600
          }
        }
        return best
      })
      setGeo({ w: Math.round(box.width), h: Math.round(box.height), d, len, maxY, dotLens })
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(story)
    document.fonts?.ready.then(measure).catch(() => {})
    const timer = window.setTimeout(measure, 600)
    return () => {
      cancelled = true
      window.clearTimeout(timer)
      ro.disconnect()
    }
  }, [])

  useEffect(() => {
    if (!geo) return
    const wrap = wrapRef.current
    const story = wrap?.parentElement
    const ink = inkRef.current
    const tip = tipRef.current
    if (!wrap || !story || !ink || !tip) return
    const dots = Array.from(story.querySelectorAll<HTMLElement>("[data-story-dot]"))
    const showTip = (length: number) => {
      const point = ink.getPointAtLength(length)
      tip.setAttribute("transform", `translate(${point.x} ${point.y})`)
      tip.style.opacity = "1"
    }
    const reduced =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    if (reduced) {
      ink.style.strokeDashoffset = "0"
      showTip(geo.len)
      return
    }
    let raf = 0
    const tick = () => {
      raf = 0
      const box = story.getBoundingClientRect()
      let scroller: { top: number; height: number } | null = null
      for (let node = story.parentElement; node && node !== document.body; node = node.parentElement) {
        const overflowY = getComputedStyle(node).overflowY
        if ((overflowY === "auto" || overflowY === "scroll") && node.scrollHeight > node.clientHeight + 4) {
          const rect = node.getBoundingClientRect()
          scroller = { top: rect.top, height: rect.height }
          break
        }
      }
      const view = scroller || { top: 0, height: window.innerHeight }
      const targetY = (view.top + 0.5 * view.height - box.top) / 0.82
      let u = 0
      if (targetY <= geo.maxY[0]) u = 0
      else if (targetY >= geo.maxY[geo.maxY.length - 1]) u = geo.len
      else {
        let lo = 0
        let hi = geo.maxY.length - 1
        while (hi - lo > 1) {
          const mid = (lo + hi) >> 1
          if (geo.maxY[mid] <= targetY) lo = mid
          else hi = mid
        }
        const span = geo.maxY[hi] - geo.maxY[lo]
        const frac = span > 0 ? (targetY - geo.maxY[lo]) / span : 0
        u = (geo.len * (lo + frac)) / (geo.maxY.length - 1)
      }
      ink.style.strokeDashoffset = String(Math.max(0, geo.len - u))
      dots.forEach((dot, index) => {
        const nearest = geo.dotLens[index]
        dot.toggleAttribute("data-story-passed", nearest != null && u >= nearest - 1)
      })
      const progress = geo.len > 0 ? u / geo.len : 0
      if (progress <= 0.01) tip.style.opacity = "0"
      else showTip(u)
    }
    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(tick)
    }
    tick()
    document.addEventListener("scroll", onScroll, { passive: true, capture: true })
    window.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("resize", onScroll)
    return () => {
      window.cancelAnimationFrame(raf)
      document.removeEventListener("scroll", onScroll, { capture: true })
      window.removeEventListener("scroll", onScroll)
      window.removeEventListener("resize", onScroll)
    }
  }, [geo])

  return (
    <div ref={wrapRef} className="am-route" aria-hidden="true" style={{ position: "absolute", inset: 0, zIndex: 0, pointerEvents: "none" }}>
      {geo && (
        <svg width={geo.w} height={geo.h} viewBox={`0 0 ${geo.w} ${geo.h}`} style={{ overflow: "visible" }}>
          <path d={geo.d} fill="none" stroke={AM.gold} strokeWidth={2} strokeDasharray="2 6" strokeLinecap="round" />
          <path d={geo.d} fill="none" stroke="none" />
          <path
            ref={inkRef}
            className="am-route__ink"
            d={geo.d}
            fill="none"
            stroke={AM.red}
            strokeWidth={2.4}
            strokeLinecap="round"
            style={{ strokeDasharray: geo.len, strokeDashoffset: geo.len }}
          />
          <g ref={tipRef} style={{ opacity: 0, transition: "transform .22s linear" }}>
            <image href={AM_ART.flower} x={-15} y={-15} width={30} height={30} preserveAspectRatio="xMidYMid meet" />
          </g>
        </svg>
      )}
    </div>
  )
}

export default function AdatMandailing(profile: TemplateProps) {
  const lang = normalizeLanguage(profile.language)
  const rootRef = useRef<HTMLDivElement | null>(null)
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const copyTimer = useRef<number | null>(null)

  const [opened, setOpened] = useState(false)
  const [lightbox, setLightbox] = useState<number | null>(null)
  const [copiedValue, setCopiedValue] = useState<string | null>(null)
  const [playing, setPlaying] = useState(false)

  const tc = profile.template_content || {}
  const gates = profile.feature_gates || {}

  // ── Copy (every string is a profile column, template_content or i18n) ────
  const coverKicker = (tc.cover_kicker || "").trim() || (lang === "en" ? "The Wedding Of" : "Undangan Pernikahan")
  const guestLabel = (tc.cover_guest_label || "").trim() || (lang === "en" ? "Dear," : "Kepada Yth:")
  const openLabel = (tc.open_button || "").trim() || t("openInvitation", lang)
  const mempelaiTitle = (tc.mempelai_title || "").trim() || (lang === "en" ? "Our Beloved Couple" : "Mempelai Berbahagia")
  // No default intro under the couple heading: only a couple-written intro
  // prints. A stored value equal to the retired default sentence is treated
  // as unset, so couples who never typed it stop seeing it after this change.
  const mempelaiIntroStored = (tc.mempelai_intro || "").trim()
  const mempelaiIntro =
    mempelaiIntroStored === "By the grace of God, we cordially invite you to celebrate and bless our wedding day." ||
    mempelaiIntroStored === "Dengan memohon rahmat Tuhan Yang Maha Esa, kami bermaksud mengundang Bapak/Ibu/Saudara/i untuk hadir dan memberi restu pada hari bahagia kami."
      ? ""
      : mempelaiIntroStored
  const openingTitle = (profile.opening_title || "").trim()
  const openingDescription = (profile.opening_description || "").trim()
  const quoteText = (profile.quote_text || "").trim()
  const quoteSource = (profile.quote_source || "").trim()
  const countdownKicker = (tc.countdown_kicker || "").trim() || (lang === "en" ? "Save the Date" : "Simpan Tanggalnya")
  const countdownTitle = (tc.countdown_title || "").trim() || (lang === "en" ? "Until the Big Day" : "Menuju Hari Bahagia")
  const countdownDays = (tc.countdown_days || "").trim() || t("days", lang)
  const countdownHours = (tc.countdown_hours || "").trim() || t("hours", lang)
  const countdownMinutes = (tc.countdown_minutes || "").trim() || t("minutes", lang)
  const countdownSeconds = (tc.countdown_seconds || "").trim() || t("seconds", lang)
  const countdownNote =
    (tc.save_date_note || "").trim() ||
    (lang === "en"
      ? "It is an honour for us if you can be present on our special day."
      : "Merupakan kehormatan bagi kami apabila Bapak/Ibu berkenan hadir.")
  const saveDateLabel = (tc.save_date_label || "").trim() || (lang === "en" ? "Add to Calendar" : "Simpan ke Kalender")
  const eventsTitle = (tc.events_title || "").trim() || (lang === "en" ? "The Celebration" : "Rangkaian Acara")
  const mapsLabel = (tc.maps_label || "").trim() || t("viewLocation", lang)
  const storyTitle = (tc.love_story_title || "").trim() || (lang === "en" ? "Our Story" : "Cerita Kami")
  const rundownTitle = (tc.rundown_title || "").trim() || (lang === "en" ? "Order of Events" : "Rundown Acara")
  const galleryTitle = (tc.gallery_title || "").trim() || (lang === "en" ? "Gallery of Memories" : "Lembar Kenangan")
  const galleryIntro =
    (tc.gallery_intro || "").trim() ||
    (lang === "en" ? "little portraits of our days" : "potret kecil dari hari-hari kami")
  const videoTitle = (tc.video_title || "").trim() || (lang === "en" ? "Our Footage" : "Video Kami")
  const videoIntro =
    (tc.video_intro || "").trim() ||
    (lang === "en" ? "A little film from the days before our wedding." : "Film singkat dari hari-hari menjelang hari bahagia kami.")
  const giftTitle = (tc.gift_intro_title || "").trim() || (lang === "en" ? "Wedding Gift" : "Tanda Kasih")
  const giftIntro =
    (tc.gift_intro_description || "").trim() ||
    (lang === "en"
      ? "Your prayers and presence are more than enough for us. Should you wish to send a token of love, here are the details."
      : "Doa dan kehadiran Bapak/Ibu sudah lebih dari cukup bagi kami. Bila berkenan memberi tanda kasih, kami sediakan pilihan berikut.")
  const giftAddressTitle = (tc.gift_address_title || "").trim() || (lang === "en" ? "Send a Gift" : "Kirim Hadiah")
  const giftNote =
    (tc.gift_note || "").trim() ||
    (lang === "en"
      ? "Please let us know after sending, so we can thank you."
      : "Mohon konfirmasi setelah mengirim agar kami dapat mengucapkan terima kasih.")
  const copyAccountLabel = (tc.copy_account_button || "").trim() || (lang === "en" ? "Copy" : "Salin")
  const copyAddressLabel = (tc.copy_address_button || "").trim() || (lang === "en" ? "Copy Address" : "Salin Alamat")
  const dressTitle =
    (profile.dresscode?.title || "").trim() ||
    (tc.dresscode_title || "").trim() ||
    (lang === "en" ? "Dress Code" : "Busana Acara")
  const dressBody =
    (profile.dresscode?.description || "").trim() ||
    (tc.dresscode_intro || "").trim() ||
    (lang === "en"
      ? "We would be delighted if you dressed in shades of red, gold or ivory."
      : "Kami akan senang bila Bapak/Ibu berkenan mengenakan busana bernuansa merah, emas, atau gading.")
  const wishesTitle = (tc.wishes_title || "").trim() || (lang === "en" ? "Wishes & Prayers" : "Ucapan & Doa")
  const wishesIntro =
    (tc.wishes_intro || "").trim() ||
    (lang === "en"
      ? "Leave a message for us. Every prayer you write will be read with gratitude."
      : "Tinggalkan pesan untuk kami. Setiap doa yang Bapak/Ibu tuliskan akan kami baca.")
  const invitingTitle = (tc.inviting_title || "").trim() || (lang === "en" ? "Our Family" : "Keluarga Kami")
  const closingTitle = (tc.closing_title || "").trim() || (lang === "en" ? "Thank You" : "Terima Kasih")
  const closingMessage =
    (tc.closing_message || "").trim() ||
    (lang === "en"
      ? "For the presence and blessing of family and friends, we thank you most sincerely."
      : "Atas kehadiran dan doa restu Bapak/Ibu/Saudara/i, kami sekeluarga mengucapkan terima kasih yang sebesar-besarnya.")
  const overText =
    lang === "en"
      ? "The celebration has taken place. Thank you!"
      : "Hari bahagia sudah berlangsung. Terima kasih!"
  const footerCredit = profile.brand ? `Wedding by ${profile.brand.name}` : "Wedding by Aksaraa"

  const wishCopy: WishesCopy = {
    nameLabel: (tc.wishes_name_label || "").trim() || (lang === "en" ? "Name" : "Nama"),
    namePlaceholder: (tc.wishes_name_placeholder || "").trim() || (lang === "en" ? "Your name" : "Nama Anda"),
    messageLabel: (tc.wishes_message_label || "").trim() || (lang === "en" ? "Your Message" : "Ucapan & Doa"),
    messagePlaceholder: (tc.wishes_message_placeholder || "").trim() || (lang === "en" ? "Write your wish..." : "Tulis ucapan Anda..."),
    submit: (tc.wishes_submit || "").trim() || (lang === "en" ? "Send Wishes" : "Kirim Ucapan"),
    empty: (tc.wishes_empty || "").trim() || (lang === "en" ? "No wishes yet. Be the first." : "Belum ada ucapan. Jadilah yang pertama."),
    loading: (tc.wishes_loading || "").trim() || t("loadingWishes", lang),
    prev: (tc.wishes_prev || "").trim() || (lang === "en" ? "Previous" : "Sebelumnya"),
    next: (tc.wishes_next || "").trim() || (lang === "en" ? "Next" : "Berikutnya"),
  }

  // ── Data from the profile ────────────────────────────────────────────────
  const slots = useMemo(() => flattenPhotos(profile.cover_photos), [profile.cover_photos])
  const coverSlot = slots[0] || ""
  const quoteSlot = slots[1] || ""
  const closingSlot = slots[2] || ""
  const countdownSlot = slots[3] || ""
  const gallery = useMemo(() => flattenPhotos(profile.gallery_photos), [profile.gallery_photos])
  const quotePhoto = quoteSlot || gallery[0] || ""
  const countdownPhoto = countdownSlot || quoteSlot || coverSlot || gallery[0] || ""
  const closingPhoto = closingSlot || gallery[gallery.length - 1] || ""
  // Natural dimensions drive the orientation-aware frames: landscape gallery
  // photos are shown whole, and the quote/countdown photos keep the aspect
  // uploaded in the editor instead of being cropped to a fixed square/4:5.
  const [naturalSizes, setNaturalSizes] = useState<NaturalSizes>({})
  const probeUrls = useMemo(
    () => Array.from(new Set([quotePhoto, countdownPhoto, ...gallery].filter(Boolean))),
    [quotePhoto, countdownPhoto, gallery]
  )
  useEffect(() => {
    let cancelled = false
    const probes: HTMLImageElement[] = []
    for (const url of probeUrls) {
      if (!url) continue
      const img = new window.Image()
      img.onload = () => {
        if (cancelled || !img.naturalWidth || !img.naturalHeight) return
        setNaturalSizes((prev) => {
          const cur = prev[url]
          if (cur && cur.w === img.naturalWidth && cur.h === img.naturalHeight) return prev
          return { ...prev, [url]: { w: img.naturalWidth, h: img.naturalHeight } }
        })
      }
      img.src = url
      probes.push(img)
    }
    return () => {
      cancelled = true
      for (const img of probes) img.onload = null
    }
  }, [probeUrls])

  const brideName = (profile.bride_name || "").trim()
  const groomName = (profile.groom_name || "").trim()
  const brideFull = (profile.bride_full_name || "").trim()
  const groomFull = (profile.groom_full_name || "").trim()
  const bridePhoto = flattenPhotos(profile.bride_photo_url)[0] || ""
  const groomPhoto = flattenPhotos(profile.groom_photo_url)[0] || ""
  const brideFallback = brideName || brideFull || t("brideLabel", lang)
  const groomFallback = groomName || groomFull || t("groomLabel", lang)
  const coupleLabel = [groomName || groomFull, brideName || brideFull].filter(Boolean).join(" & ") || (lang === "en" ? "The Wedding" : "Pernikahan")
  const guestName = profile.guest_name || t("honoredGuest", lang)

  const hashtagRaw = (profile.display_name || "").trim()
  const hashtagText = hashtagRaw ? (hashtagRaw.startsWith("#") ? hashtagRaw : `#${hashtagRaw}`) : ""

  const events = useMemo(
    () =>
      (profile.sessions || []).filter(
        (s) => !!s && !!((s.name || "").trim() || (s.venue || "").trim() || (s.date || "").trim() || (s.address || "").trim())
      ),
    [profile.sessions]
  )
  const eventDate = toIsoDate(events[0]?.date) || toIsoDate(profile.estimated_wedding_date) || ""
  const welcomeVenue = (events[0]?.venue || "").trim()
  const welcomeCity = cityFromAddress(events[0]?.address || "")
  const calendarSession =
    events.find((ev) => !!toIsoDate(ev.date)) || (profile.estimated_wedding_date ? { date: profile.estimated_wedding_date } : undefined)
  const calendarUrl = calendarSession ? gcalLink(calendarSession, groomName || groomFull, brideName || brideFull) : ""
  const cd = useCountdown(eventDate)

  const stories = useMemo(() => {
    if (gates.story === false || profile.story_visible === false) return []
    return (profile.stories || [])
      .filter((s) => !!s && !!((s.title || "").trim() || (s.description || "").trim() || (s.image_url || "").trim()))
      .map((s) => ({
        title: (s.title || "").trim(),
        description: (s.description || "").trim(),
        imageUrl: (s.image_url || "").trim(),
        year: (s.year || "").trim(),
      }))
  }, [profile.stories, profile.story_visible, gates.story])

  const rundown = useMemo(() => {
    if (profile.rundown_visible === false) return []
    return (profile.rundown || []).filter((item) => !!item && !!((item.time || "").trim() || (item.description || "").trim()))
  }, [profile.rundown, profile.rundown_visible])

  const honored = useMemo(() => {
    if (gates.inviting_families === false || profile.inviting_families_visible === false) return []
    return (profile.inviting_families || []).map((f) => (f || "").trim()).filter(Boolean)
  }, [profile.inviting_families, profile.inviting_families_visible, gates.inviting_families])

  const accounts = useMemo(() => {
    if (profile.gift_section_visible === false) return []
    return (profile.gift_accounts || []).filter((a) => !!a && !!((a.account_number || "").trim() || (a.provider_name || "").trim() || (a.account_name || "").trim()))
  }, [profile.gift_accounts, profile.gift_section_visible])
  const giftAddress = profile.gift_section_visible !== false && gates.gift_address !== false ? (profile.gift_address || "").trim() : ""
  const giftAddressName = (profile.gift_address_name || "").trim()
  const hasGift = accounts.length > 0 || !!giftAddress

  const dressColors = useMemo(() => {
    const raw = profile.dresscode?.colors || []
    return raw
      .map((c: unknown) => (typeof c === "string" ? c : c && typeof c === "object" ? (c as { hex?: string; name?: string }).hex || "" : ""))
      .map((hex) => String(hex || "").trim())
      .filter(Boolean)
  }, [profile.dresscode])
  const hasDresscode =
    profile.dresscode_visible !== false &&
    (!!(profile.dresscode?.title || "").trim() || !!(profile.dresscode?.description || "").trim() || dressColors.length > 0)

  const wishesOn = profile.wish_section_visible !== false
  const film = videoSource(profile.video_url)
  const hasVideo = !!film && gates.video !== false && profile.video_section_visible !== false

  const hasOpening = !!(openingTitle || openingDescription)
  const hasKutipan = !!(quoteText || quoteSource)
  const hasCouple = !!(brideFallback || groomFallback || bridePhoto || groomPhoto)
  const hasEvents = events.length > 0
  const hasStory = stories.length > 0
  const hasRundown = rundown.length > 0
  const hasGallery = gallery.length > 0
  const hasInviting = honored.length > 0

  const galleryRows = useMemo(() => {
    const rows: { img: string; i: number }[][] = []
    for (let i = 0; i < gallery.length; i += 3) {
      rows.push(gallery.slice(i, i + 3).map((img, k) => ({ img, i: i + k })))
    }
    return rows
  }, [gallery])

  const videoPoster = useMemo(() => {
    if (!film) return ""
    const yt = film.src.match(/youtube\.com\/embed\/([A-Za-z0-9_-]{11})/)
    if (yt) return `https://i.ytimg.com/vi/${yt[1]}/hqdefault.jpg`
    return quotePhoto || coverSlot || ""
  }, [film, quotePhoto, coverSlot])

  // Reference track as the template default: used whenever the profile has no
  // own track (or the platform default fallback). A couple's own track_url
  // always wins.
  const rawTrack = (profile.track_url || "").trim()
  const trackUrl = !rawTrack || rawTrack === ASSETS.defaultMusic ? AM_MUSIC : rawTrack
  const hasTrack = !!trackUrl

  const waHref = `https://wa.me/${brandWhatsapp(profile)}?text=${encodeURIComponent(
    lang === "en"
      ? `Hi ${profile.brand?.name || "Aksaraa Wedding"}, I'm interested in a digital invitation`
      : `Halo ${profile.brand?.name || "Aksaraa Wedding"}, saya tertarik membuat undangan digital`
  )}`

  const showGuestDock =
    !profile.preview_mode &&
    !profile.template_demo &&
    opened &&
    lightbox === null &&
    (!!profile.guest_id || (profile.guest_link_strict === false && !!profile.guest_slug)) &&
    !!profile.wedding_profile_id

  const photoAria = useCallback(
    (index: number) => tf("openPhoto", lang, { n: index, total: Math.max(1, gallery.length) }),
    [lang, gallery.length]
  )

  const openInvitation = useCallback(() => {
    setOpened(true)
    window.scrollTo(0, 0)
    const audio = audioRef.current
    if (audio) audio.play().then(() => setPlaying(true), () => setPlaying(false))
  }, [])

  const toggleMusic = () => {
    const audio = audioRef.current
    if (!audio) return
    if (audio.paused) audio.play().then(() => setPlaying(true), () => setPlaying(false))
    else {
      audio.pause()
      setPlaying(false)
    }
  }

  const handleCopy = async (value: string) => {
    const ok = await copyPlainText(value)
    if (!ok) return
    setCopiedValue(value)
    if (copyTimer.current) window.clearTimeout(copyTimer.current)
    copyTimer.current = window.setTimeout(() => setCopiedValue(null), 2200)
  }

  const stepLightbox = useCallback((delta: number) => {
    setLightbox((current) => {
      if (current === null || gallery.length === 0) return current
      return (current + delta + gallery.length) % gallery.length
    })
  }, [gallery.length])

  useEffect(() => {
    document.body.style.overflow = opened ? "" : "hidden"
    return () => {
      document.body.style.overflow = ""
    }
  }, [opened])

  useEffect(() => {
    return () => {
      if (copyTimer.current) window.clearTimeout(copyTimer.current)
    }
  }, [])

  useReveal(opened, rootRef)

  useEffect(() => {
    if (lightbox === null) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setLightbox(null)
      if (event.key === "ArrowRight") stepLightbox(1)
      if (event.key === "ArrowLeft") stepLightbox(-1)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [lightbox, stepLightbox])

  const people = [
    {
      key: "bride",
      shortName: brideName || brideFull,
      fullName: brideName && brideFull ? brideFull : "",
      parents: (profile.bride_parents || "").trim(),
      instagram: (profile.bride_instagram || "").trim(),
      photo: bridePhoto,
      fallback: AM_ART.bride,
      ratio: AM_RATIO.bride,
    },
    {
      key: "groom",
      shortName: groomName || groomFull,
      fullName: groomName && groomFull ? groomFull : "",
      parents: (profile.groom_parents || "").trim(),
      instagram: (profile.groom_instagram || "").trim(),
      photo: groomPhoto,
      fallback: AM_ART.groom,
      ratio: AM_RATIO.groom,
    },
  ]

  const countdownCells: [string | null | undefined, string, string][] = [
    [cd?.d, countdownDays, "d"],
    [cd?.h, countdownHours, "h"],
    [cd?.m, countdownMinutes, "m"],
    [cd?.s, countdownSeconds, "s"],
  ]

  return (
    <div
      ref={rootRef}
      className={`adat-mandailing-root inv-animate${opened ? " is-open" : " is-locked"}`}
      data-phase={opened ? "open" : "shut"}
      data-fs="adat"
    >
      {hasTrack && (
        <audio
          ref={audioRef}
          loop
          preload="metadata"
          data-warm-audio
          src={trackUrl}
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
        />
      )}

      {/* 1 — Cover gate */}
      {!opened && (
        <section
          className="md-gate"
          data-section="cover"
          role="dialog"
          aria-modal="true"
          aria-label={t("openInvitation", lang)}
          onClick={openInvitation}
          style={{
            position: "relative",
            minHeight: "100svh",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            backgroundColor: AM.ivory,
            backgroundImage: `url(${AM_ART.coverTop}), url(${AM_ART.coverFoot}), url(${AM_ART.paper})`,
            backgroundSize: "100% auto, 100% auto, 450px auto",
            backgroundPosition: "50% 0, 50% 100%, 50% 0",
            backgroundRepeat: "no-repeat, no-repeat, repeat",
            overflow: "clip",
            isolation: "isolate",
            textAlign: "center",
          }}
        >
          <Scene>
            <span style={{ position: "absolute", left: 0, right: 0, top: 0, height: 0, paddingTop: "16.6%" }}>
              <Orn
                kind="sway"
                src={AM_ART.betelDivider}
                origin="100% 0%"
                loop="md-sway 15s"
                rotate={-28}
                style={{ right: -62, top: "calc(100% + 64px)", width: 128 }}
              />
            </span>
            <Orn kind="hang" src={AM_ART.umbrella} origin="50% 0%" loop="md-hang 9s" style={{ left: -26, bottom: 96, width: 92, opacity: 0.92 }} />
            <Orn kind="sway" src={AM_ART.betelSpray} origin="0% 100%" loop="md-sway 12s" rotate={-10} style={{ right: -70, bottom: 74, width: 190 }} />
          </Scene>
          <div style={{ position: "relative", zIndex: 2, padding: "44px 24px 118px" }}>
            <div className="inv-enter" data-delay="1">
              <Plaque width={226}>
                <span style={{ ...amCaps(10.5, 0.24, AM.redInk), whiteSpace: "nowrap" }}>{coverKicker}</span>
              </Plaque>
            </div>
            {coverSlot ? (
              <div className="inv-enter" data-delay="2" style={{ marginTop: 2 }}>
                <Frame width={206}>
                  <Photo src={coverSlot} style={{ width: "100%", aspectRatio: "4 / 5" }} eager />
                </Frame>
              </div>
            ) : (
              <div className="inv-enter" data-delay="2" style={{ marginTop: 14 }}>
                <Figure src={AM_ART.couple} height={262} ratio={AM_RATIO.couple} className="md-figure" />
              </div>
            )}
            <h2 className="inv-enter" data-delay="3" style={{ margin: coverSlot ? "6px 0 0" : "14px 0 0", fontWeight: 400, fontSize: 16 }}>
              <CoupleNames
                size={coverSlot ? 42 : 48}
                bride={brideFallback}
                groom={groomFallback}
              />
            </h2>
            <div className="inv-enter" data-delay="4" style={{ marginTop: 8, display: "flex", alignItems: "center", justifyContent: "center", gap: 12 }}>
              <Dia size={7} color={AM.gold} />
              {eventDate && <p style={{ ...amCaps(12.5, 0.2, AM.ink), whiteSpace: "nowrap" }}>{shortDate(eventDate, lang)}</p>}
              <Dia size={7} color={AM.gold} />
            </div>
            <div
              className="inv-enter"
              data-delay="5"
              style={{
                width: 250,
                maxWidth: "100%",
                margin: "12px auto 0",
                boxSizing: "border-box",
                padding: "9px 16px 10px",
                background: "rgba(255,249,239,.92)",
                border: `1.8px solid ${AM.red}`,
                borderRadius: 12,
                boxShadow: `inset 0 0 0 3px rgba(255,249,239,.92), inset 0 0 0 4.2px ${AM.gold}`,
              }}
            >
              <p style={amCaps(9.5, 0.2, AM.inkSoft)}>{guestLabel}</p>
              <p style={{ margin: "3px 0 0", fontFamily: AM_FONT.body, fontWeight: 800, fontSize: 16, lineHeight: 1.25, color: AM.ink, overflowWrap: "anywhere" }}>
                {guestName}
              </p>
            </div>
            <div className="inv-enter" data-delay="6" style={{ marginTop: 14 }}>
              <button type="button" onClick={openInvitation} style={amPill(false)}>
                {openLabel}
              </button>
            </div>
          </div>
        </section>
      )}

      <div className="am-body" aria-hidden={!opened}>
          {opened && hasTrack && (
            <div style={{ position: "sticky", top: 0, zIndex: 30, height: 0 }}>
              <div style={{ display: "flex", justifyContent: "flex-end", padding: "12px 12px 0" }}>
                <button
                  type="button"
                  className="am-music-btn"
                  onClick={toggleMusic}
                  aria-label={playing ? t("pauseMusic", lang) : t("playMusic", lang)}
                  aria-pressed={playing}
                >
                  {playing ? (
                    <span aria-hidden="true" style={{ display: "inline-flex", alignItems: "flex-end", gap: 3 }}>
                      <i className="am-eq am-eq-1" />
                      <i className="am-eq am-eq-2" />
                      <i className="am-eq am-eq-3" />
                    </span>
                  ) : (
                    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                      <path d="M9 18V5l10-2v13" />
                      <circle cx="6" cy="18" r="3" />
                      <circle cx="16" cy="16" r="3" />
                    </svg>
                  )}
                </button>
              </div>
            </div>
          )}
          {/* 3 — Welcome */}
          <Band
            band="splash"
            section="welcome"
            tone="ivory"
            n={0}
            edge={false}
            style={{ textAlign: "center", paddingTop: 150 }}
            scene={
              <>
                <img
                  src={AM_ART.coverTop}
                  alt=""
                  draggable={false}
                  style={{ position: "absolute", left: 0, top: 0, display: "block", width: "100%", maxWidth: "none", height: "auto" }}
                />
                <Orn kind="sway" src={AM_ART.betelSpray} origin="50% 0%" loop="md-sway 12s" style={{ left: "50%", top: 58, width: 330, marginLeft: -165 }} />
                <Twinkle side="left" top="58%" n={1} />
              </>
            }
          >
            <div data-reveal className="md-o1" style={{ marginTop: 18 }}>
              <img src={AM_ART.bulang} alt="" aria-hidden="true" draggable={false} className="md-float" style={{ display: "block", width: 150, maxWidth: "100%", height: "auto", margin: "0 auto" }} />
            </div>
            <div data-reveal className="md-o2" style={{ marginTop: 18 }}>
              <Plaque width={234}>
                <span style={{ ...amCaps(10.5, 0.24, AM.redInk), whiteSpace: "nowrap" }}>{coverKicker}</span>
              </Plaque>
            </div>
            <h2 data-reveal className="md-ohold" style={{ margin: "14px 0 0", fontWeight: 400, fontSize: 16 }}>
              <CoupleNames size={56} steps={["md-n1", "md-n2", "md-n3"]} bride={brideFallback} groom={groomFallback} />
            </h2>
            <div data-reveal className="md-o4">
              <Divider width={240} style={{ margin: "12px auto 0" }} />
            </div>
            <div data-reveal className="md-ohold" style={{ ...AM_CARD, width: 300, maxWidth: "100%", margin: "18px auto 0", padding: "18px 18px 16px" }}>
              {eventDate && <p className="md-o5b" style={{ ...amCaps(12, 0.14, AM.ink), textWrap: "balance" }}>{longDate(eventDate, lang)}</p>}
              <div className="md-o5" style={{ display: "flex", justifyContent: "center", margin: "8px 0 6px" }}>
                <DiaGroup />
              </div>
              {welcomeVenue && <p className="md-o6" style={{ margin: 0, ...amBody(15.5, AM.ink, 1.35), fontWeight: 700 }}>{welcomeVenue}</p>}
              {welcomeCity && <p className="md-o7" style={{ ...amCaps(10, 0.26, AM.redInk), marginTop: 4 }}>{welcomeCity}</p>}
            </div>
          </Band>

          {/* 4 — Kalimat pembuka */}
          {hasOpening && (
            <Band band="quote" section="opening" tone="blush" n={1} style={{ textAlign: "center" }} scene={<Twinkle side="right" top="56%" n={2} />}>
              <div
                data-reveal
                className="md-card"
                style={{ position: "relative", ...AM_CARD, padding: "50px 24px 40px" }}
              >
                <span aria-hidden="true" style={{ position: "absolute", left: -14, bottom: -14, width: 56, pointerEvents: "none" }}>
                  <img src={AM_ART.cornerFlower} alt="" draggable={false} className="md-flower" style={{ display: "block", width: "100%", maxWidth: "none", height: "auto" }} />
                </span>
                <span aria-hidden="true" style={{ position: "absolute", right: -14, top: -14, width: 56, pointerEvents: "none", rotate: "180deg" }}>
                  <img src={AM_ART.cornerFlower} alt="" draggable={false} className="md-flower" style={{ display: "block", width: "100%", maxWidth: "none", height: "auto" }} />
                </span>
                {openingTitle && (
                  <div style={{ padding: "0 5px" }}>
                    <FitLine
                      as="h2"
                      text={openingTitle}
                      size={28}
                      color={AM.redInk}
                      lh={1.15}
                      allowWrap
                      wrapStyle={{ marginBottom: openingDescription ? 10 : 0 }}
                    />
                  </div>
                )}
                {openingDescription && (
                  <p style={{ margin: "0 auto", maxWidth: 280, ...amBody(15, AM.inkSoft, 1.75), textWrap: "pretty" }}>{openingDescription}</p>
                )}
              </div>
            </Band>
          )}

          {/* 5 — Mempelai */}
          {hasCouple && (
            <Band
              band="couple"
              section="couple"
              tone="ivory"
              n={2}
              style={{ textAlign: "center" }}
              scene={
                <>
                  <Twinkle side="left" top="36%" n={3} />
                  <Twinkle side="right" top="74%" n={4} />
                </>
              }
            >
              <Heading value={mempelaiTitle} intro={mempelaiIntro} n={2} />
              {people.map((person, index) => (
                <div key={person.key} style={{ marginTop: index === 0 ? 30 : 18 }}>
                  {index === 1 && (
                    <div data-reveal className="md-amp" style={{ margin: "0 auto 10px", display: "flex", alignItems: "center", justifyContent: "center", gap: 14 }}>
                      <Dia size={8} color={AM.gold} />
                      <span style={{ display: "block", ...amScript(64, AM.red, 600, 1) }}>{"&"}</span>
                      <Dia size={8} color={AM.gold} />
                    </div>
                  )}
                  {person.photo ? (
                    <div data-reveal={index === 0 ? "left" : "right"} className="md-print">
                      <Frame width={250}>
                        <Photo src={person.photo} style={{ width: "100%", aspectRatio: "4 / 5" }} alt={person.shortName || ""} />
                      </Frame>
                    </div>
                  ) : (
                    <div data-reveal={index === 0 ? "left" : "right"} className="md-print">
                      <Figure src={person.fallback} height={240} ratio={person.ratio} className="md-figure" />
                    </div>
                  )}
                  <div data-reveal>
                    {person.shortName && (
                      <FitLine as="p" text={person.shortName} size={46} color={AM.ink} lh={1.05} wrapStyle={{ marginTop: 14 }} />
                    )}
                    {person.fullName && (
                      <FitLine
                        as="p"
                        text={person.fullName}
                        size={22}
                        color={AM.redInk}
                        lh={1.2}
                        wrapStyle={{ marginTop: person.shortName ? 4 : 14 }}
                      />
                    )}
                    {person.parents && (
                      <p style={{ margin: "8px auto 0", maxWidth: 300, ...amBody(14.5, AM.inkSoft, 1.65), whiteSpace: "pre-line" }}>{person.parents}</p>
                    )}
                    {person.instagram && (
                      <a
                        href={`https://instagram.com/${person.instagram.replace(/^@/, "")}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Instagram ${person.instagram}`}
                        style={{
                          marginTop: 12,
                          display: "inline-flex",
                          alignItems: "center",
                          justifyContent: "center",
                          width: 44,
                          height: 44,
                          background: AM.card,
                          border: `2px solid ${AM.red}`,
                          borderRadius: 999,
                          color: AM.redInk,
                          boxShadow: `inset 0 0 0 2px ${AM.card}, inset 0 0 0 3.2px ${AM.goldSoft}`,
                        }}
                      >
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
                          <rect x="3" y="3" width="18" height="18" rx="5" />
                          <circle cx="12" cy="12" r="4" />
                          <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
                        </svg>
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </Band>
          )}

          {/* 6 — Event */}
          {hasEvents && (
            <Band
              band="events"
              section="events"
              tone="blush"
              n={4}
              edge={false}
              scene={<Twinkle side="left" top="44%" n={5} />}
            >
              <Heading value={eventsTitle} n={4} />
              <div data-reveal className="md-ink" style={{ margin: "20px -10px 0" }}>
                <img src={AM_ART.bagas} alt="" aria-hidden="true" draggable={false} style={{ display: "block", width: "100%", maxWidth: 360, height: "auto", margin: "0 auto" }} />
              </div>
              <div style={{ marginTop: 26, display: "flex", flexDirection: "column", gap: 34 }}>
                {events.map((ev, index) => (
                  <div key={`${ev.name || "event"}-${index}`} data-reveal={index % 2 ? "right" : "left"} className="md-card">
                    <div style={{ ...AM_CARD, textAlign: "center", padding: "32px 20px 24px" }}>
                      <img
                        src={AM_ART.songketTab}
                        alt=""
                        aria-hidden="true"
                        draggable={false}
                        className="md-tape"
                        style={{ position: "absolute", left: "50%", top: -12, width: 96, marginLeft: -48, maxWidth: "none", height: "auto" }}
                      />
                      <span aria-hidden="true" style={{ position: "absolute", left: -14, bottom: -14, width: 56, pointerEvents: "none" }}>
                        <img src={AM_ART.cornerFlower} alt="" draggable={false} className="md-flower" style={{ display: "block", width: "100%", maxWidth: "none", height: "auto" }} />
                      </span>
                      <span aria-hidden="true" style={{ position: "absolute", right: -14, top: -14, width: 56, pointerEvents: "none", rotate: "180deg" }}>
                        <img src={AM_ART.cornerFlower} alt="" draggable={false} className="md-flower" style={{ display: "block", width: "100%", maxWidth: "none", height: "auto" }} />
                      </span>
                      {(ev.name || "").trim() && <p style={{ margin: 0, ...amScript(32, AM.ink, 600, 1.08) }}>{ev.name}</p>}
                      <div style={{ display: "flex", justifyContent: "center", margin: "10px 0 0" }}>
                        <DiaGroup />
                      </div>
                      {toIsoDate(ev.date) && <p style={{ ...amCaps(11, 0.16, AM.redInk), marginTop: 12 }}>{longDate(ev.date, lang)}</p>}
                      {(ev.time || "").trim() && <p style={{ margin: "4px 0 0", ...amBody(15, AM.inkSoft) }}>{ev.time}</p>}
                      {(ev.venue || "").trim() && <p style={{ margin: "12px 0 0", ...amBody(16, AM.ink, 1.45), fontWeight: 800 }}>{ev.venue}</p>}
                      {(ev.address || "").trim() && (
                        <p style={{ margin: "4px auto 0", maxWidth: 280, ...amBody(14.5, AM.inkSoft, 1.55), textWrap: "pretty" }}>{ev.address}</p>
                      )}
                      {(ev.maps_url || "").trim() && (
                        <div style={{ marginTop: 16 }}>
                          <a href={ev.maps_url} target="_blank" rel="noopener noreferrer" style={amPill(false)}>
                            {mapsLabel}
                          </a>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </Band>
          )}

          {/* 7 — Countdown */}
          {eventDate && (
            <Band
              band="countdown"
              section="countdown"
              tone="red"
              n={3}
              style={{ textAlign: "center" }}
              scene={<Orn kind="hang" src={AM_ART.umbrella} origin="50% 0%" loop="md-hang 9s" style={{ left: 30, top: 34, width: 62, opacity: 0.95 }} />}
            >
              <Heading value={countdownTitle} n={3} onRed eyebrow={countdownKicker} />
              {countdownPhoto && (
                <div data-reveal className="md-print" style={{ marginTop: 26 }}>
                  <PrintFrame width={220} tilt={-2} hold="corners">
                    <Photo
                      src={countdownPhoto}
                      style={{ width: "100%", aspectRatio: naturalAspect(countdownPhoto, naturalSizes) || "4 / 5" }}
                      fit="contain"
                    />
                  </PrintFrame>
                </div>
              )}
              <div data-reveal className="md-ink" style={{ position: "relative", margin: "22px auto 0", width: 232, maxWidth: "100%" }}>
                <div style={{ position: "relative", width: "100%", aspectRatio: String(AM_RATIO.calendar) }}>
                  <img
                    src={AM_ART.calendar}
                    alt=""
                    aria-hidden="true"
                    draggable={false}
                    style={{ position: "absolute", inset: 0, width: "100%", height: "100%", maxWidth: "none" }}
                  />
                  <div
                    style={{
                      position: "absolute",
                      left: `${100 * AM_CALENDAR_INNER.left}%`,
                      right: `${(1 - AM_CALENDAR_INNER.right) * 100}%`,
                      top: `${100 * AM_CALENDAR_INNER.top}%`,
                      bottom: `${(1 - AM_CALENDAR_INNER.bottom) * 100}%`,
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <p style={amCaps(10.5, 0.2, AM.redInk)}>{dayName(eventDate, lang)}</p>
                    <p style={{ margin: 0, ...amScript(60, AM.ink, 600, 1) }}>{dayNum(eventDate)}</p>
                    <p style={{ ...amCaps(10.5, 0.14, AM.ink), whiteSpace: "nowrap" }}>{monthYear(eventDate, lang)}</p>
                  </div>
                </div>
              </div>
              {cd?.over ? (
                <p data-reveal style={{ margin: "22px auto 0", maxWidth: 300, textAlign: "center", ...amBody(15, AM.creamSoft, 1.65) }}>{overText}</p>
              ) : (
                <div style={{ margin: "24px auto 0", maxWidth: 300, display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 9 }}>
                  {countdownCells.map(([value, label, key]) => (
                    <div key={key} data-reveal className="md-cell" style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                      <span
                        style={{
                          width: "100%",
                          maxWidth: 66,
                          aspectRatio: "1 / 1.08",
                          background: AM.card,
                          borderRadius: 14,
                          border: `2px solid ${AM.goldSoft}`,
                          boxShadow: `inset 0 0 0 3px ${AM.card}, inset 0 0 0 4.2px ${AM.red}, 0 4px 0 rgba(40,6,4,.25)`,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          ...amScript(30, AM.red, 600, 1),
                          fontVariantNumeric: "tabular-nums lining-nums",
                        }}
                      >
                        {value ?? "–"}
                      </span>
                      <span style={{ ...amCaps(9.5, 0.12, AM.creamInk), marginTop: 9 }}>{label}</span>
                    </div>
                  ))}
                </div>
              )}
              <div data-reveal>
                <p style={{ margin: "24px auto 0", maxWidth: 300, ...amBody(15, AM.creamSoft, 1.65) }}>{countdownNote}</p>
              </div>
              {calendarUrl && (
                <div data-reveal style={{ marginTop: 18 }}>
                  <a href={calendarUrl} target="_blank" rel="noopener noreferrer" style={amPill(true)}>
                    {saveDateLabel}
                  </a>
                </div>
              )}
              <div data-reveal className="md-ink" style={{ marginTop: 26 }}>
                <img
                  src={AM_ART.gordang}
                  alt=""
                  aria-hidden="true"
                  draggable={false}
                  className="md-drum"
                  style={{ display: "block", width: 250, maxWidth: "100%", height: "auto", margin: "0 auto" }}
                />
              </div>
            </Band>
          )}

          {/* 8 — Love story */}
          {hasStory && (
            <Band band="story" section="story" tone="ivory" n={8} scene={<Twinkle side="left" top="50%" n={9} />}>
              <Heading value={storyTitle} n={8} />
              <div className="md-story" style={{ position: "relative", marginTop: 34, marginLeft: -12, marginRight: -12 }}>
                <StoryRoute />
                <div style={{ position: "relative", display: "flex", flexDirection: "column", gap: 44 }}>
                  {stories.map((story, index) => {
                    const right = index % 2 === 1
                    const hasPhoto = !!story.imageUrl
                    const pill = storyWhenLabel(story.year, lang) || pad2(index + 1)
                    return (
                      <div key={`${story.title || "story"}-${index}`} data-story-row style={{ position: "relative", [right ? "paddingLeft" : "paddingRight"]: 50 }}>
                        <span
                          data-story-dot
                          aria-hidden="true"
                          className="md-dot"
                          style={{
                            position: "absolute",
                            [right ? "left" : "right"]: 15,
                            top: 22,
                            width: 16,
                            height: 16,
                            rotate: "45deg",
                            border: `2px solid ${AM.red}`,
                            background: AM.card,
                            boxSizing: "border-box",
                          }}
                        />
                        {hasPhoto && (
                          <div
                            data-reveal={right ? "right" : "left"}
                            className="md-print"
                            style={{ width: "60%", marginLeft: right ? "auto" : 0, position: "relative", zIndex: 2 }}
                          >
                            <PrintFrame width="100%" tilt={right ? 2 : -2} hold="none" lip={10}>
                              <div style={{ aspectRatio: "4 / 5", overflow: "clip", background: AM.placeholder }}>
                                <img
                                  src={story.imageUrl}
                                  alt=""
                                  loading="lazy"
                                  style={{ display: "block", width: "100%", height: "100%", maxWidth: "none", objectFit: "cover" }}
                                />
                              </div>
                            </PrintFrame>
                          </div>
                        )}
                        <div
                          data-reveal={right ? "left" : "right"}
                          className="md-slap"
                          style={{
                            position: "relative",
                            zIndex: 1,
                            width: hasPhoto ? "86%" : "100%",
                            marginTop: hasPhoto ? -26 : 0,
                            marginLeft: right ? 0 : "auto",
                          }}
                        >
                          <div style={{ ...amSlap(index % 2 ? "ivory" : "blush"), padding: hasPhoto ? "38px 18px 20px" : "24px 18px 20px" }}>
                            <p
                              style={{
                                display: "inline-block",
                                margin: "0 0 8px",
                                padding: "4px 12px",
                                border: `1.6px solid ${AM.red}`,
                                borderRadius: 999,
                                background: "rgba(255,255,255,.7)",
                                ...amCaps(9.5, 0.16, AM.redInk),
                                whiteSpace: "normal",
                              }}
                            >
                              {pill}
                            </p>
                            {story.title && <h3 style={{ margin: "0 0 6px", ...amScript(26, AM.ink, 600, 1.1) }}>{story.title}</h3>}
                            {story.description && <p style={{ margin: 0, ...amBody(15, AM.inkSoft, 1.65) }}>{story.description}</p>}
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            </Band>
          )}

          {/* 9 — Rundown */}
          {hasRundown && (
            <Band band="rundown" section="rundown" tone="blush" n={9} style={{ textAlign: "center" }} scene={<Twinkle side="right" top="44%" n={10} />}>
              <Heading value={rundownTitle} n={9} size={36} />
              <div data-reveal className="md-card" style={{ ...AM_CARD, marginTop: 28, padding: "30px 18px 22px" }}>
                <img
                  src={AM_ART.songketTab}
                  alt=""
                  aria-hidden="true"
                  draggable={false}
                  className="md-tape"
                  style={{ position: "absolute", left: "50%", top: -12, width: 92, marginLeft: -46, maxWidth: "none", height: "auto" }}
                />
                <div style={{ display: "flex", flexDirection: "column", gap: 0 }}>
                  {rundown.map((item, index) => (
                    <div
                      key={`${item.time || "time"}-${index}`}
                      data-reveal
                      style={{
                        padding: index === 0 ? "0 0 18px" : "18px 0",
                        borderTop: index === 0 ? undefined : `1px dashed ${AM.rule}`,
                        textAlign: "center",
                      }}
                    >
                      {(item.time || "").trim() && <p style={{ margin: 0, ...amScript(28, AM.redInk, 600, 1.05) }}>{item.time}</p>}
                      {(item.description || "").trim() && (
                        <p style={{ margin: (item.time || "").trim() ? "4px auto 0" : 0, maxWidth: 280, ...amBody(15, AM.inkSoft, 1.55) }}>
                          {item.description}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </Band>
          )}

          {/* 10 — Gallery */}
          {hasGallery && (
            <Band
              band="gallery"
              section="gallery"
              tone="ivory"
              n={7}
              style={{ paddingLeft: 22, paddingRight: 22 }}
              scene={<Twinkle side="left" top="40%" n={8} />}
            >
              <Heading value={galleryTitle} n={7} />
              {galleryRows.map((row, rowIndex) => {
                const [first, ...rest] = row
                const firstLandscape = isLandscapePhoto(first.img, naturalSizes)
                const firstRatio = firstLandscape ? naturalAspect(first.img, naturalSizes) || "3 / 2" : "4 / 5"
                return (
                  <div key={rowIndex} style={{ marginTop: rowIndex === 0 ? 30 : 38 }}>
                    <button
                      type="button"
                      onClick={() => setLightbox(first.i)}
                      aria-label={photoAria(first.i + 1)}
                      data-reveal
                      className="md-print"
                      style={{ display: "block", width: "100%", padding: 0, border: "none", background: "none", cursor: "zoom-in" }}
                    >
                      <PrintFrame width={268} tilt={rowIndex % 2 ? 1.5 : -1.5} hold="top" flower>
                        <Photo
                          src={first.img}
                          style={{ width: "100%", aspectRatio: firstRatio }}
                          fit={firstLandscape ? "contain" : "cover"}
                        />
                      </PrintFrame>
                    </button>
                    {rowIndex === 0 && galleryIntro && (
                      <div data-reveal className="md-note" style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 10, margin: "16px 0 0" }}>
                        <Dia size={7} color={AM.gold} />
                        <p style={{ margin: 0, maxWidth: 250, textAlign: "center", ...amScript(20, AM.redInk, 600, 1.2), textWrap: "balance" }}>
                          {galleryIntro}
                        </p>
                        <Dia size={7} color={AM.gold} />
                      </div>
                    )}
                    {rest.length > 0 && (
                      <div
                        style={{
                          display: "flex",
                          flexDirection: rowIndex % 2 ? "row-reverse" : "row",
                          alignItems: "flex-start",
                          justifyContent: rest.length === 1 ? "center" : "space-between",
                          gap: 12,
                          marginTop: 20,
                        }}
                      >
                        {rest.map((cell, cellIndex) => {
                          const baseSpec = GALLERY_TILES[(rowIndex % 2) * 2 + cellIndex]
                          const cellLandscape = isLandscapePhoto(cell.img, naturalSizes)
                          // Landscape tiles keep their natural ratio and use the
                          // rounded shape (an arch would clip the top corners).
                          const spec = cellLandscape
                            ? { shape: "round" as const, ratio: naturalAspect(cell.img, naturalSizes) || "3 / 2", tilt: baseSpec.tilt }
                            : baseSpec
                          return (
                            <button
                              key={cell.i}
                              type="button"
                              onClick={() => setLightbox(cell.i)}
                              aria-label={photoAria(cell.i + 1)}
                              data-reveal
                              className="md-tile"
                              style={{
                                position: "relative",
                                display: "block",
                                padding: 0,
                                border: "none",
                                background: "none",
                                cursor: "zoom-in",
                                width: rest.length === 1 ? "56%" : "48%",
                                marginTop: cellIndex === 1 ? 46 : 0,
                              }}
                            >
                              <span
                                style={{
                                  display: "block",
                                  rotate: `${spec.tilt}deg`,
                                  background: AM.card,
                                  padding: 7,
                                  boxSizing: "border-box",
                                  border: `2.2px solid ${AM.red}`,
                                  borderRadius: GALLERY_SHAPES[spec.shape].outer,
                                  boxShadow: `inset 0 0 0 3.6px ${AM.card}, inset 0 0 0 5px ${AM.gold}, 0 8px 18px rgba(46,26,20,.18)`,
                                }}
                              >
                                <Photo
                                  src={cell.img}
                                  style={{ width: "100%", aspectRatio: spec.ratio, borderRadius: GALLERY_SHAPES[spec.shape].inner }}
                                  fit={cellLandscape ? "contain" : "cover"}
                                />
                              </span>
                            </button>
                          )
                        })}
                      </div>
                    )}
                  </div>
                )
              })}
              {gallery.length > 0 && hashtagText && (
                <div data-reveal className="md-note" style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 10, marginTop: 26 }}>
                  <DiaGroup />
                  <p style={{ margin: 0, ...amScript(26, AM.ink, 600, 1.1), overflowWrap: "anywhere" }}>{hashtagText}</p>
                  <DiaGroup />
                </div>
              )}
            </Band>
          )}

          {/* Kutipan — moved below the gallery */}
          {hasKutipan && (
            <Band band="kutipan" section="quote" tone="blush" n={8} style={{ textAlign: "center" }} scene={<Twinkle side="right" top="56%" n={3} />}>
              {quotePhoto && (
                <div data-reveal className="md-print" style={{ position: "relative", zIndex: 2, marginBottom: -30 }}>
                  <PrintFrame width={212} tilt={2} hold="top">
                    <Photo
                      src={quotePhoto}
                      style={{ width: "100%", aspectRatio: naturalAspect(quotePhoto, naturalSizes) || "1 / 1" }}
                      fit="contain"
                    />
                  </PrintFrame>
                </div>
              )}
              <div
                data-reveal
                className="md-card"
                style={{ position: "relative", ...AM_CARD, padding: quotePhoto ? "58px 24px 40px" : "50px 24px 40px" }}
              >
                <span aria-hidden="true" style={{ position: "absolute", left: -14, bottom: -14, width: 56, pointerEvents: "none" }}>
                  <img src={AM_ART.cornerFlower} alt="" draggable={false} className="md-flower" style={{ display: "block", width: "100%", maxWidth: "none", height: "auto" }} />
                </span>
                <span aria-hidden="true" style={{ position: "absolute", right: -14, top: -14, width: 56, pointerEvents: "none", rotate: "180deg" }}>
                  <img src={AM_ART.cornerFlower} alt="" draggable={false} className="md-flower" style={{ display: "block", width: "100%", maxWidth: "none", height: "auto" }} />
                </span>
                {quoteText && (
                  <p style={{ margin: "0 auto", maxWidth: 280, ...amBody(15, AM.inkSoft, 1.75), textWrap: "pretty" }}>{quoteText}</p>
                )}
                {quoteSource && <p style={{ margin: "14px 0 0", ...amScript(24, AM.redInk, 600, 1.1) }}>{quoteSource}</p>}
              </div>
            </Band>
          )}

          {/* 11 — Video */}
          {hasVideo && film && (
            <Band band="video" section="video" tone="blush" n={10} style={{ textAlign: "center" }} scene={<Twinkle side="right" top="46%" n={11} />}>
              <Heading value={videoTitle} n={10} size={36} />
              <div data-reveal>
                <p style={{ margin: "14px auto 0", maxWidth: 310, ...amBody(15, AM.inkSoft, 1.6) }}>{videoIntro}</p>
              </div>
              <div data-reveal className="md-print" style={{ marginTop: 26 }}>
                <PrintFrame width="100%" tilt={-1} hold="corners" lip={9}>
                  <div style={{ position: "relative", width: "100%", aspectRatio: "16 / 10", overflow: "clip", background: "#000" }}>
                    <InlineFilm
                      src={film.src}
                      kind={film.kind}
                      poster={videoPoster}
                      title={videoTitle}
                      youtubeId={youtubeIdOf(film.src)}
                    />
                  </div>
                </PrintFrame>
              </div>
            </Band>
          )}

          {/* 12 — Wedding gift */}
          {hasGift && (
            <Band band="gift" section="gift" tone="ivory" n={10} style={{ textAlign: "center" }} scene={<Twinkle side="right" top="62%" n={11} />}>
              <div data-reveal className="md-ink">
                <img src={AM_ART.gift} alt="" aria-hidden="true" draggable={false} style={{ display: "block", width: 220, maxWidth: "100%", height: "auto", margin: "0 auto 8px" }} />
              </div>
              <Heading value={giftTitle} intro={giftIntro} n={10} size={36} />
              <div style={{ marginTop: 28, display: "flex", flexDirection: "column", gap: 26 }}>
                {accounts.map((account, index) => (
                  <div key={`${account.account_number || "acc"}-${index}`} data-reveal={index % 2 ? "right" : "left"} className="md-card">
                    <div style={{ ...AM_CARD, padding: "30px 18px 20px" }}>
                      <img
                        src={AM_ART.songketTab}
                        alt=""
                        aria-hidden="true"
                        draggable={false}
                        className="md-tape"
                        style={{ position: "absolute", left: "50%", top: -12, width: 92, marginLeft: -46, maxWidth: "none", height: "auto" }}
                      />
                      {(account.provider_name || "").trim() && (
                        <p style={amCaps(11.5, 0.22, AM.redInk)}>{account.provider_name}</p>
                      )}
                      {(account.account_number || "").trim() && (
                        <p className="am-gift-number" style={{ margin: "8px 0 0", fontFamily: AM_FONT.mono, fontSize: 19, letterSpacing: ".06em", color: AM.ink }}>
                          {account.account_number}
                        </p>
                      )}
                      {(account.account_name || "").trim() && (
                        <p style={{ margin: "4px 0 0", ...amBody(15, AM.inkSoft) }}>{account.account_name}</p>
                      )}
                      {account.account_number && (
                        <div style={{ marginTop: 14 }}>
                          <button type="button" onClick={() => void handleCopy(account.account_number || "")} style={amPill(true)}>
                            {copiedValue === account.account_number ? t("copied", lang) : copyAccountLabel}
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
                {giftAddress && (
                  <div data-reveal className="md-slap" style={{ ...amSlap("blush"), marginTop: 26, padding: "22px 18px 20px" }}>
                    <p style={amCaps(10, 0.2, AM.redInk)}>{giftAddressTitle}</p>
                    {giftAddressName && (
                      <p style={{ margin: "8px auto 0", maxWidth: 290, ...amBody(15, AM.ink, 1.5), fontWeight: 800 }}>{giftAddressName}</p>
                    )}
                    <p style={{ margin: "6px auto 0", maxWidth: 290, ...amBody(15, AM.inkSoft, 1.6), whiteSpace: "pre-line" }}>{giftAddress}</p>
                    <div style={{ marginTop: 14 }}>
                      <button type="button" onClick={() => void handleCopy(giftAddress)} style={amPill(true)}>
                        {copiedValue === giftAddress ? t("copied", lang) : copyAddressLabel}
                      </button>
                    </div>
                  </div>
                )}
                <div data-reveal>
                  <p style={{ margin: "0 auto", maxWidth: 312, ...amBody(14.5, AM.inkSoft, 1.6), textWrap: "pretty" }}>{giftNote}</p>
                </div>
              </div>
            </Band>
          )}

          {/* 13 — Dress code */}
          {hasDresscode && (
            <Band band="dressCode" section="dresscode" tone="blush" n={12} style={{ textAlign: "center" }} scene={<Twinkle side="left" top="54%" n={6} />}>
              <Heading value={dressTitle} intro={dressBody} n={5} size={36} />
              <div data-reveal className="md-pair" style={{ display: "flex", alignItems: "flex-end", justifyContent: "center", gap: 22, marginTop: 24 }}>
                <img src={AM_ART.bulang} alt="" aria-hidden="true" draggable={false} className="md-float" style={{ display: "block", width: 96, maxWidth: "none", height: "auto" }} />
                <img src={AM_ART.ampu} alt="" aria-hidden="true" draggable={false} className="md-float md-float-b" style={{ display: "block", width: 82, maxWidth: "none", height: "auto" }} />
              </div>
              {dressColors.length > 0 && (
                <div data-reveal className="md-swatches" style={{ ...AM_CARD, display: "inline-flex", gap: 14, padding: "18px 20px 16px", marginTop: 18 }}>
                  {dressColors.map((hex, index) => (
                    <span
                      key={`${hex}-${index}`}
                      style={{
                        width: 42,
                        height: 42,
                        background: hex,
                        rotate: "45deg",
                        margin: 4,
                        borderRadius: 6,
                        border: `2px solid ${AM.card}`,
                        boxShadow: `0 0 0 1.6px ${AM.gold}, 0 3px 6px rgba(46,26,20,.2)`,
                      }}
                    />
                  ))}
                </div>
              )}
            </Band>
          )}

          {/* 14 — Wishes */}
          {wishesOn && (
            <Band band="rsvp" section="wishes" tone="ivory" n={11} scene={<Twinkle side="left" top="46%" n={12} />}>
              <Heading value={wishesTitle} intro={wishesIntro} n={11} size={36} />
              <Wishes
                weddingProfileId={profile.wedding_profile_id}
                guestId={profile.guest_id}
                guestName={profile.guest_name}
                guestLinkStrict={profile.guest_link_strict}
                coupleName={coupleLabel}
                language={profile.language}
                copy={wishCopy}
              />
            </Band>
          )}

          {/* 15 — Turut mengundang */}
          {hasInviting && (
            <Band band="family" section="inviting" tone="blush" n={9} style={{ textAlign: "center" }} scene={<Twinkle side="right" top="40%" n={10} />}>
              <Heading value={invitingTitle} n={9} size={36} />
              <div
                data-reveal
                className="md-slap"
                style={{
                  ...amSlap("ivory"),
                  marginTop: 30,
                  padding: "30px 20px 24px",
                  display: "flex",
                  flexDirection: "column",
                  gap: 4,
                }}
              >
                <img
                  src={AM_ART.songketTab}
                  alt=""
                  aria-hidden="true"
                  draggable={false}
                  style={{ position: "absolute", left: "50%", top: -12, width: 92, marginLeft: -46, maxWidth: "none", height: "auto" }}
                />
                {honored.map((name, index) => (
                  <div key={`${name}-${index}`}>
                    {index > 0 && (
                      <div aria-hidden="true" style={{ display: "flex", justifyContent: "center", margin: "12px 0 14px" }}>
                        <Dia size={6} color={AM.gold} />
                      </div>
                    )}
                    <p style={{ margin: "4px 0 0", ...amBody(16, AM.ink, 1.5), fontWeight: 700 }}>{name}</p>
                  </div>
                ))}
              </div>
            </Band>
          )}

          {/* 16 — Closing */}
          <Band
            band="closing"
            section="closing"
            tone="ivory"
            n={12}
            corners={false}
            style={{ textAlign: "center", paddingBottom: 0 }}
            scene={<Orn kind="hang" src={AM_ART.umbrella} origin="50% 0%" loop="md-hang 10s" style={{ left: -16, top: "44%", width: 66, opacity: 0.9 }} />}
          >
            {closingPhoto ? (
              <div data-reveal className="md-print" style={{ position: "relative", zIndex: 1 }}>
                <Frame width={254}>
                  <Photo src={closingPhoto} style={{ width: "100%", aspectRatio: "4 / 5" }} alt={coupleLabel} />
                </Frame>
              </div>
            ) : (
              <div data-reveal className="md-print" style={{ position: "relative", zIndex: 1 }}>
                <Figure src={AM_ART.couple} height={250} ratio={AM_RATIO.couple} className="md-figure" />
              </div>
            )}
            <div data-reveal>
              <FitLine as="p" text={closingTitle} size={38} color={AM.ink} lh={1.1} wrapStyle={{ marginTop: 20 }} />
            </div>
            <div data-reveal>
              <p style={{ margin: "12px auto 0", maxWidth: 310, ...amBody(15, AM.inkSoft, 1.7), textWrap: "pretty" }}>{closingMessage}</p>
            </div>
            <h2 data-reveal style={{ margin: "24px 0 0", fontWeight: 400, fontSize: 16 }}>
              <CoupleNames size={44} bride={brideFallback} groom={groomFallback} />
            </h2>
            <div data-reveal>
              <Divider width={220} className="md-draw" style={{ margin: "14px auto 0" }} />
              {hashtagText && <p style={{ margin: "12px 0 0", ...amScript(26, AM.redInk, 600, 1.2), overflowWrap: "anywhere" }}>{hashtagText}</p>}
              {eventDate && <p style={{ ...amCaps(11, 0.2, AM.ink), marginTop: 6 }}>{shortDate(eventDate, lang)}</p>}
            </div>
            <div data-reveal className="md-ink md-foot" style={{ margin: "34px -28px 0", overflow: "clip" }}>
              <img src={AM_ART.thanks} alt="" aria-hidden="true" draggable={false} style={{ display: "block", width: "122%", marginLeft: "-11%", maxWidth: "none", height: "auto" }} />
            </div>

            <footer className="tpl-footer am-footer">
              <a
                className="tpl-footer__link"
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={t("contactWhatsapp", lang)}
              >
                <BrandFooterMark
                  profile={profile}
                  fallbackLogo={ASSETS.galeriEnvelope.aksaraaLogo}
                  badgeClassName="tpl-footer__badge"
                  logoClassName="tpl-footer__logo"
                  ctaClassName="tpl-footer__cta"
                >
                  {footerCredit}
                </BrandFooterMark>
              </a>
              <p className="tpl-footer__text">
                {`© ${new Date().getFullYear()} ${coupleLabel}. ${t("allRightsReserved", lang)}`}
              </p>
            </footer>
          </Band>
      </div>

      {showGuestDock && (
        <InvitationOverlay
          guestId={profile.guest_id}
          guestSlug={profile.guest_slug}
          allowFlexibleRsvp={profile.guest_link_strict === false}
          guestName={profile.guest_name || t("honoredGuest", lang)}
          coupleName={coupleLabel}
          weddingProfileId={profile.wedding_profile_id!}
          guestQrUrl={profile.guest_qr_url}
          guestTableNumber={profile.guest_table_number}
          guestRsvpStatus={profile.guest_rsvp_status}
          guestRsvpMessage={profile.guest_rsvp_message || undefined}
          rsvpMaxPax={profile.rsvp_max_pax ?? 2}
          qrEnabled={profile.feature_gates?.qr_code_book === true}
          anchor="bottom"
          language={profile.language}
        />
      )}

      {lightbox !== null && gallery.length > 0 && (
        <div
          className="am-viewer"
          role="dialog"
          aria-modal="true"
          aria-label={t("photoViewer", lang)}
          onClick={(event) => {
            if (event.target === event.currentTarget) setLightbox(null)
          }}
        >
          <img className="am-viewer__img" src={gallery[lightbox]} alt="" />
          <button type="button" className="am-viewer__close" onClick={() => setLightbox(null)} aria-label={t("close", lang)}>
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
          {gallery.length > 1 && (
            <>
              <button type="button" className="am-viewer__nav am-viewer__nav--prev" onClick={() => stepLightbox(-1)} aria-label={t("previousPhoto", lang)}>
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M15 5l-7 7 7 7" />
                </svg>
              </button>
              <button type="button" className="am-viewer__nav am-viewer__nav--next" onClick={() => stepLightbox(1)} aria-label={t("nextPhoto", lang)}>
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </>
          )}
          <span className="am-viewer__count">{`${lightbox + 1} / ${gallery.length}`}</span>
        </div>
      )}

    </div>
  )
}

function CoupleNames({
  size = 50,
  steps,
  bride,
  groom,
}: {
  size?: number
  steps?: string[]
  bride: string
  groom: string
}) {
  const style: CSSProperties = { display: "block", ...amScript(size, AM.ink, 600, 1.02) }
  return (
    <span style={{ display: "block" }}>
      <span className={steps?.[0]} style={style}>
        {bride}
      </span>
      <span
        aria-hidden="true"
        className={steps?.[1]}
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 10,
          ...amScript(0.56 * size, AM.red, 600, 1),
          margin: "4px 0",
          pointerEvents: "none",
        }}
      >
        <Dia size={6} color={AM.gold} />
        {"&"}
        <Dia size={6} color={AM.gold} />
      </span>
      <span className={steps?.[2]} style={style}>
        {groom}
      </span>
    </span>
  )
}
