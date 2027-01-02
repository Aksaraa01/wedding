"use client"

import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react"
import BrandFooterMark from "@/components/templates/shared/BrandFooterMark"
import InvitationOverlay from "@/components/InvitationOverlay"
import { ASSETS } from "@/lib/assets"
import { brandWhatsapp } from "@/lib/brandContact"
import { copyPlainText } from "@/lib/clipboard"
import { formatDate } from "@/lib/formatDate"
import { normalizeLanguage, t, tf } from "@/lib/i18n"
import type { TemplateProps } from "@/types/template"
import { countdownTarget, coverPhoto as coverSlotPhoto, flattenPhotos, gcalLink, videoSource } from "../shared/lib"
import Wishes, { type WishesCopy } from "./Wishes"
import "./moonlight-sapphire.css"

type Lang = "id" | "en"

const A = (name: string) => `/templates/moonlight-sapphire/${name}`

const ART = {
  crescentRule: A("crescent-rule.webp"),
  moonRule: A("moon-rule.webp"),
  oval: A("oval.webp"),
  fringe: A("fringe.webp"),
  ring: A("ring.webp"),
  crest: A("crest.webp"),
  bowl: A("bowl.webp"),
}

const RATIO: Record<string, string> = {
  "arc.webp": "240 / 539",
  "bank.webp": "400 / 370",
  "bowl.webp": "600 / 585",
  "corner.webp": "300 / 283",
  "crescent-rule.webp": "340 / 109",
  "crest.webp": "130 / 128",
  "fan.webp": "660 / 445",
  "fringe.webp": "820 / 187",
  "horizon.webp": "980 / 804",
  "medallion.webp": "680 / 653",
  "moon-rule.webp": "460 / 91",
  "lantern.webp": "116 / 397",
  "oval.webp": "600 / 886",
  "parasol.webp": "660 / 693",
  "petal-01.webp": "120 / 140",
  "petal-02.webp": "120 / 75",
  "petal-03.webp": "120 / 82",
  "petal-04.webp": "120 / 132",
  "petal-05.webp": "120 / 191",
  "petal-06.webp": "120 / 98",
  "petal-07.webp": "120 / 126",
  "petal-08.webp": "82 / 153",
  "petal-09.webp": "120 / 122",
  "petal-10.webp": "39 / 39",
  "petal-11.webp": "106 / 103",
  "petal-12.webp": "120 / 160",
  "petal-13.webp": "106 / 164",
  "petal-14.webp": "120 / 130",
  "petal-15.webp": "120 / 83",
  "petal-16.webp": "101 / 80",
  "petal-17.webp": "120 / 85",
  "petal-18.webp": "36 / 34",
  "petal-19.webp": "120 / 96",
  "petal-20.webp": "120 / 95",
  "petal-21.webp": "34 / 34",
  "petal-22.webp": "120 / 112",
  "ring.webp": "720 / 800",
  "sprig.webp": "240 / 338",
  "strand-a.webp": "124 / 520",
  "strand-b.webp": "124 / 549",
  "tassel.webp": "90 / 222",
  "vignette.webp": "980 / 804",
  "wreath.webp": "780 / 807",
}

const STAR_COLORS = ["#F4EBD4", "#9DB3DA", "#D6BE8E"]

type Motion = "sway" | "swing" | "garland" | "drift" | "breathe" | "fan" | "rock" | "float" | "spin" | "turn"

type ScrollOrn = "still" | "lean" | "swing" | "travel" | "fall" | "rise" | "lift" | "spin" | "open" | "turn" | "rock" | "foot" | "bloom"

type OrnProps = {
  name: string
  motion?: Motion
  scrollOrn?: ScrollOrn
  lean?: string
  style?: CSSProperties
  rotate?: string
  scale?: string
  opacity?: number
  origin?: string
  loading?: "lazy" | "eager"
  className?: string
  duration?: string
  delay?: string
}

function Orn({
  name,
  motion,
  scrollOrn = "still",
  lean,
  style,
  rotate,
  scale,
  opacity,
  origin,
  loading = "lazy",
  className,
  duration,
  delay,
}: OrnProps) {
  const vars: Record<string, string> = {}
  if (duration) vars["--ms-dur"] = duration
  if (delay) vars["--ms-delay"] = delay
  if (lean) vars["--ms-lean"] = lean
  return (
    <span
      className={`ms-orn ms-scroll-${scrollOrn}${className ? ` ${className}` : ""}`}
      style={{ ...style, ...vars, transformOrigin: origin } as CSSProperties}
      aria-hidden="true"
    >
      <span
        className={`ms-orn__s${motion ? ` ms-motion ms-${motion}` : ""}`}
        style={{ opacity, transformOrigin: origin }}
      >
        <img
          src={A(name)}
          alt=""
          draggable={false}
          loading={loading}
          decoding="async"
          style={{ aspectRatio: RATIO[name] || "1 / 1", rotate, scale }}
        />
      </span>
    </span>
  )
}

function StarField({ seed = 0, count = 8 }: { seed?: number; count?: number }) {
  const stars = Array.from({ length: count }, (_, i) => {
    const edge = i % 3
    const size = 6 + ((i * 3 + seed) % 3) * 3
    const top = 8 + ((i * 23 + seed * 13) % 84)
    const duration = 3.6 + ((i * 13 + seed * 7) % 34) / 10
    const style: CSSProperties = {
      top: `${top}%`,
      width: size,
      height: size,
      background: STAR_COLORS[i % 3],
      animationDuration: `${duration.toFixed(1)}s`,
      animationDelay: `${((i * 0.7 + seed * 0.3) % 3).toFixed(1)}s`,
    }
    if (edge === 0) style.left = `${6 + (i % 3) * 7}px`
    else if (edge === 1) style.right = `${6 + (i % 3) * 7}px`
    else style.left = `${12 + ((i * 17) % 76)}%`
    return <span key={`${seed}-${i}`} className="ms-spark" style={style} />
  })
  return (
    <span className="ms-stars" aria-hidden="true">
      {stars}
    </span>
  )
}

function Moon({
  k = 0.5,
  kf,
  wax = false,
  className,
  style,
}: {
  k?: number
  kf?: number
  wax?: boolean
  className?: string
  style?: CSSProperties
}) {
  const start = kf ?? k
  return (
    <span
      className={`ms-moon${wax ? " ms-moon--wax" : ""}${className ? ` ${className}` : ""}`}
      style={{ ["--ms-k" as string]: k, ["--ms-kf" as string]: start, ["--ms-kt" as string]: k, ...style } as CSSProperties}
      aria-hidden="true"
    >
      <span className="ms-moon__disc">
        <span className="ms-moon__lit" />
        <span className="ms-moon__shade" />
        <span className="ms-moon__lit ms-moon__lit--right" />
      </span>
      <span className="ms-moon__ring" />
    </span>
  )
}

function Seam({ k }: { k: number }) {
  return (
    <span className="ms-seam" aria-hidden="true">
      <span className="ms-seam__line" />
      <Moon k={k} kf={Math.max(0, k - 0.07)} wax className="ms-moon--seam" />
      <span className="ms-seam__line" />
    </span>
  )
}

type BandHeadingProps = {
  kicker?: string
  title?: string
  divider?: boolean
  className?: string
}

function BandHeading({ kicker, title, divider = true, className }: BandHeadingProps) {
  return (
    <div className={`ms-head ms-reveal${className ? ` ${className}` : ""}`} data-ms-reveal>
      {kicker ? <p className="ms-kicker">{kicker}</p> : null}
      {title ? <h2 className="ms-heading">{title}</h2> : null}
      {divider ? (
        <img
          className="ms-rule"
          src={ART.crescentRule}
          alt=""
          aria-hidden="true"
          loading="lazy"
          width={340}
          height={109}
        />
      ) : null}
    </div>
  )
}

function BandOrnaments({ variant }: { variant: string }) {
  if (variant === "welcome") {
    return (
      <>
        <Orn name="fan.webp" motion="fan" scrollOrn="still" style={{ width: 313.8, right: -127.2, top: 163.6 }} rotate="10deg" opacity={0.14} origin="50% 88%" duration="11s" />
        <Orn name="fringe.webp" motion="garland" scrollOrn="still" style={{ width: 410, left: "calc(50% - 205px)", top: 0 }} opacity={0.9} origin="50% 0%" duration="12s" />
        <Orn name="tassel.webp" motion="swing" scrollOrn="still" style={{ width: 45.4, left: "calc(50% - 175.8px)", top: 11.3 }} opacity={0.95} origin="50% 0%" duration="11s" />
        <Orn name="bowl.webp" motion="rock" scrollOrn="still" style={{ width: 146.9, left: -34.4, bottom: -22.5 }} opacity={0.95} origin="50% 100%" duration="13s" />
        <Orn name="petal-01.webp" motion="drift" scrollOrn="still" style={{ width: 52, left: 30, top: 150 }} opacity={0.7} duration="26s" />
        <Orn name="petal-07.webp" motion="drift" scrollOrn="still" style={{ width: 44, right: 34, top: 250 }} opacity={0.65} duration="23s" />
        <Orn name="petal-22.webp" motion="drift" scrollOrn="still" style={{ width: 60, right: 24, top: 360 }} opacity={0.6} duration="29s" />
        <StarField seed={1} count={10} />
      </>
    )
  }
  if (variant === "quote") {
    return (
      <>
        <Orn name="wreath.webp" motion="spin" scrollOrn="spin" style={{ width: 401.2, left: "calc(50% - 198.5px)", top: 141.4 }} opacity={0.16} duration="150s" />
        <Orn name="corner.webp" motion="sway" scrollOrn="lean" lean="8deg" style={{ width: 150, left: -40, top: 0 }} opacity={0.9} origin="0% 0%" />
        <Orn name="strand-b.webp" motion="swing" scrollOrn="swing" style={{ width: 48, right: 6, top: 0 }} opacity={0.95} origin="50% 0%" />
        <Orn name="arc.webp" motion="sway" scrollOrn="lean" lean="-6deg" style={{ width: 84, right: -42, top: "46%" }} opacity={0.6} origin="50% 0%" />
        <Orn name="bank.webp" motion="sway" scrollOrn="lean" lean="-8deg" style={{ width: 140, right: -34, bottom: -16 }} opacity={0.9} origin="100% 100%" />
        <Orn name="petal-03.webp" motion="drift" scrollOrn="travel" style={{ width: 40, left: 26, top: "58%" }} opacity={0.6} duration="24s" />
        <Orn name="petal-13.webp" motion="drift" scrollOrn="travel" style={{ width: 30, right: 40, top: "22%" }} opacity={0.55} duration="27s" />
        <StarField seed={2} count={6} />
      </>
    )
  }
  if (variant === "couple") {
    return (
      <>
        <Orn name="strand-a.webp" motion="swing" scrollOrn="swing" style={{ width: 48, left: 6, top: 0 }} opacity={0.95} origin="50% 0%" />
        <Orn name="corner.webp" motion="sway" scrollOrn="lean" lean="8deg" style={{ width: 150, right: -46, top: 0 }} scale="-1 1" opacity={0.9} origin="0% 0%" />
        <Orn name="tassel.webp" motion="swing" scrollOrn="swing" style={{ width: 49.9, right: 27.2, top: -3 }} opacity={1} origin="50% 0%" />
        <Orn name="arc.webp" motion="sway" scrollOrn="lean" lean="-6deg" style={{ width: 90, right: -42, top: "41%" }} opacity={0.6} origin="50% 0%" />
        <Orn name="sprig.webp" motion="sway" scrollOrn="lean" lean="8deg" style={{ width: 114.8, left: -32.3, bottom: -21.3 }} opacity={0.85} origin="57% 100%" />
        <Orn name="bank.webp" motion="sway" scrollOrn="lean" lean="-8deg" style={{ width: 150, right: -38, bottom: -16 }} opacity={0.9} origin="100% 100%" />
        <Orn name="petal-01.webp" motion="drift" scrollOrn="travel" style={{ width: 46, right: 18, top: "30%" }} opacity={0.6} duration="25s" />
        <Orn name="petal-06.webp" motion="drift" scrollOrn="travel" style={{ width: 50, left: 14, top: "62%" }} opacity={0.55} duration="28s" />
        <Orn name="petal-17.webp" motion="drift" scrollOrn="travel" style={{ width: 58, right: 10, top: "80%" }} opacity={0.5} duration="30s" />
        <Orn name="medallion.webp" motion="float" scrollOrn="rise" style={{ width: 354.1, left: "calc(50% - 177.2px)", top: "calc(50% - 171.9px)" }} opacity={0.09} />
        <StarField seed={3} count={6} />
      </>
    )
  }
  if (variant === "countdown" || variant === "rundown") {
    return (
      <>
        <Orn name="corner.webp" motion="sway" scrollOrn="lean" lean="8deg" style={{ width: 140, left: -44, top: 0 }} opacity={0.9} origin="0% 0%" />
        <Orn name="strand-b.webp" motion="swing" scrollOrn="swing" style={{ width: 48, right: 6, top: 0 }} opacity={0.95} origin="50% 0%" />
        <Orn name="sprig.webp" motion="sway" scrollOrn="lean" lean="8deg" style={{ width: 110.6, left: -28.2, bottom: -19.2 }} opacity={0.85} origin="57% 100%" />
        <Orn name="fan.webp" motion="fan" scrollOrn="open" style={{ width: 184.1, right: -70.2, bottom: -25.4 }} rotate="-12deg" opacity={0.9} origin="50% 88%" />
        <Orn name="petal-05.webp" motion="drift" scrollOrn="travel" style={{ width: 44, right: 30, top: "40%" }} opacity={0.65} duration="25s" />
        <Orn name="petal-18.webp" motion="drift" scrollOrn="travel" style={{ width: 12, left: 40, top: "64%" }} opacity={0.8} duration="22s" />
        <StarField seed={variant === "rundown" ? 10 : 4} count={6} />
      </>
    )
  }
  if (variant === "events") {
    return (
      <>
        <Orn name="fan.webp" motion="fan" scrollOrn="open" style={{ width: 345.2, left: "calc(50% - 172.2px)", top: "calc(30% - 7px)" }} opacity={0.1} origin="50% 88%" />
        <Orn name="strand-a.webp" motion="swing" scrollOrn="swing" style={{ width: 48, left: 6, top: 0 }} opacity={0.95} origin="50% 0%" />
        <Orn name="corner.webp" motion="sway" scrollOrn="lean" lean="8deg" style={{ width: 146, right: -44, top: 0 }} scale="-1 1" opacity={0.9} origin="0% 0%" />
        <Orn name="arc.webp" motion="sway" scrollOrn="lean" lean="-6deg" style={{ width: 86, right: -44, top: "55%" }} opacity={0.55} origin="50% 0%" />
        <Orn name="bank.webp" motion="sway" scrollOrn="lean" lean="-8deg" style={{ width: 140, left: -36, bottom: -16 }} scale="-1 1" opacity={0.9} origin="100% 100%" />
        <Orn name="petal-06.webp" motion="drift" scrollOrn="travel" style={{ width: 48, left: 24, top: "34%" }} opacity={0.6} duration="26s" />
        <Orn name="petal-20.webp" motion="drift" scrollOrn="travel" style={{ width: 34, right: 30, top: "78%" }} opacity={0.6} duration="23s" />
        <StarField seed={5} count={6} />
      </>
    )
  }
  if (variant === "dress") {
    return (
      <>
        <Orn name="corner.webp" motion="sway" scrollOrn="lean" lean="8deg" style={{ width: 130, left: -44, top: 0 }} opacity={0.85} origin="0% 0%" />
        <Orn name="tassel.webp" motion="swing" scrollOrn="swing" style={{ width: 49.9, left: 18.9, top: -3 }} opacity={1} origin="50% 0%" />
        <Orn name="strand-b.webp" motion="swing" scrollOrn="swing" style={{ width: 48, right: 6, top: 0 }} opacity={0.95} origin="50% 0%" />
        <Orn name="sprig.webp" motion="sway" scrollOrn="lean" lean="8deg" style={{ width: 106.3, left: -26.1, bottom: -19.1 }} opacity={0.85} origin="57% 100%" />
        <Orn name="parasol.webp" motion="turn" scrollOrn="turn" style={{ width: 178, right: -65.6, bottom: -30.7 }} rotate="-8deg" opacity={0.95} origin="74% 100%" />
        <Orn name="petal-09.webp" motion="drift" scrollOrn="travel" style={{ width: 42, right: 26, top: "30%" }} opacity={0.6} duration="24s" />
        <Orn name="petal-02.webp" motion="drift" scrollOrn="travel" style={{ width: 34, left: 30, top: "62%" }} opacity={0.6} duration="28s" />
        <Orn name="wreath.webp" motion="spin" scrollOrn="spin" style={{ width: 339.5, left: "calc(50% - 168px)", top: "calc(50% - 177.3px)" }} opacity={0.12} duration="140s" />
        <StarField seed={6} count={6} />
      </>
    )
  }
  if (variant === "video") {
    return (
      <>
        <Orn name="medallion.webp" motion="float" scrollOrn="rise" style={{ width: 333.3, right: -136.5, top: "calc(18% - 6.5px)" }} opacity={0.08} />
        <Orn name="strand-a.webp" motion="swing" scrollOrn="swing" style={{ width: 48, left: 6, top: 0 }} opacity={0.95} origin="50% 0%" />
        <Orn name="corner.webp" motion="sway" scrollOrn="lean" lean="8deg" style={{ width: 140, right: -44, top: 0 }} scale="-1 1" opacity={0.9} origin="0% 0%" />
        <Orn name="arc.webp" motion="sway" scrollOrn="lean" lean="-6deg" style={{ width: 84, left: -44, top: "50%" }} scale="-1 1" opacity={0.55} origin="50% 0%" />
        <Orn name="sprig.webp" motion="sway" scrollOrn="lean" lean="8deg" style={{ width: 102.1, left: -26.1, bottom: -18.9 }} opacity={0.85} origin="57% 100%" />
        <Orn name="bank.webp" motion="sway" scrollOrn="lean" lean="-8deg" style={{ width: 140, right: -36, bottom: -16 }} opacity={0.9} origin="100% 100%" />
        <Orn name="petal-14.webp" motion="drift" scrollOrn="travel" style={{ width: 42, right: 26, top: "36%" }} opacity={0.6} duration="27s" />
        <Orn name="petal-04.webp" motion="drift" scrollOrn="travel" style={{ width: 56, left: 24, top: "72%" }} opacity={0.6} duration="24s" />
        <StarField seed={7} count={6} />
      </>
    )
  }
  if (variant === "gallery") {
    return (
      <>
        <Orn name="horizon.webp" motion="float" scrollOrn="foot" style={{ width: 460, left: "calc(50% - 230px)", bottom: -24 }} opacity={0.14} origin="50% 100%" duration="22s" />
        <Orn name="corner.webp" motion="sway" scrollOrn="lean" lean="8deg" style={{ width: 146, left: -44, top: 0 }} opacity={0.9} origin="0% 0%" />
        <Orn name="strand-b.webp" motion="swing" scrollOrn="swing" style={{ width: 48, right: 6, top: 0 }} opacity={0.95} origin="50% 0%" />
        <Orn name="sprig.webp" motion="sway" scrollOrn="lean" lean="8deg" style={{ width: 106.3, left: -30.1, bottom: -17.1 }} opacity={0.9} origin="57% 100%" />
        <Orn name="bank.webp" motion="sway" scrollOrn="lean" lean="-8deg" style={{ width: 140, right: -36, bottom: -16 }} opacity={0.9} origin="100% 100%" />
        <Orn name="petal-16.webp" motion="drift" scrollOrn="travel" style={{ width: 30, left: 18, top: "14%" }} opacity={0.6} duration="23s" />
        <Orn name="petal-21.webp" motion="drift" scrollOrn="travel" style={{ width: 12, right: 22, top: "12%" }} opacity={0.8} duration="21s" />
        <Orn name="petal-17.webp" motion="drift" scrollOrn="travel" style={{ width: 44, left: 0, top: "38%" }} opacity={0.6} duration="29s" />
        <Orn name="petal-19.webp" motion="drift" scrollOrn="travel" style={{ width: 42, right: 0, top: "66%" }} opacity={0.55} duration="26s" />
        <StarField seed={8} count={8} />
      </>
    )
  }
  if (variant === "story") {
    return (
      <>
        <Orn name="strand-a.webp" motion="swing" scrollOrn="swing" style={{ width: 48, left: 6, top: 0 }} opacity={0.95} origin="50% 0%" />
        <Orn name="corner.webp" motion="sway" scrollOrn="lean" lean="8deg" style={{ width: 140, right: -44, top: 0 }} scale="-1 1" opacity={0.9} origin="0% 0%" />
        <Orn name="bowl.webp" motion="rock" scrollOrn="rock" style={{ width: 149, left: -38.5, bottom: -20.6 }} opacity={0.9} origin="50% 100%" />
        <Orn name="bank.webp" motion="sway" scrollOrn="lean" lean="-8deg" style={{ width: 140, right: -36, bottom: -16 }} opacity={0.9} origin="100% 100%" />
        <Orn name="petal-08.webp" motion="drift" scrollOrn="travel" style={{ width: 26, left: 6, top: "40%" }} opacity={0.55} duration="25s" />
        <Orn name="petal-11.webp" motion="drift" scrollOrn="travel" style={{ width: 32, right: 8, top: "66%" }} opacity={0.6} duration="28s" />
        <Orn name="petal-10.webp" motion="drift" scrollOrn="travel" style={{ width: 12, left: 12, top: "84%" }} opacity={0.8} duration="22s" />
        <StarField seed={9} count={9} />
      </>
    )
  }
  if (variant === "family") {
    return (
      <>
        <Orn name="vignette.webp" motion="float" scrollOrn="lift" style={{ width: 400, left: "calc(50% - 200px)", bottom: -30 }} opacity={0.16} duration="22s" />
        <Orn name="corner.webp" motion="sway" scrollOrn="lean" lean="8deg" style={{ width: 140, left: -44, top: 0 }} opacity={0.9} origin="0% 0%" />
        <Orn name="strand-b.webp" motion="swing" scrollOrn="swing" style={{ width: 48, right: 6, top: 0 }} opacity={0.95} origin="50% 0%" />
        <Orn name="sprig.webp" motion="sway" scrollOrn="lean" lean="8deg" style={{ width: 104.2, left: -28.1, bottom: -19 }} opacity={0.85} origin="57% 100%" />
        <Orn name="bank.webp" motion="sway" scrollOrn="lean" lean="-8deg" style={{ width: 136, right: -34, bottom: -16 }} opacity={0.9} origin="100% 100%" />
        <Orn name="petal-15.webp" motion="drift" scrollOrn="travel" style={{ width: 44, right: 22, top: "28%" }} opacity={0.6} duration="26s" />
        <Orn name="petal-02.webp" motion="drift" scrollOrn="travel" style={{ width: 30, left: 30, top: "58%" }} opacity={0.6} duration="24s" />
        <StarField seed={11} count={6} />
      </>
    )
  }
  if (variant === "gift") {
    return (
      <>
        <Orn name="parasol.webp" motion="turn" scrollOrn="turn" style={{ width: 335, left: -118.3, top: "calc(26% - 8.9px)" }} rotate="-8deg" opacity={0.12} origin="74% 100%" duration="18s" />
        <Orn name="strand-a.webp" motion="swing" scrollOrn="swing" style={{ width: 48, left: 6, top: 0 }} opacity={0.95} origin="50% 0%" />
        <Orn name="corner.webp" motion="sway" scrollOrn="lean" lean="8deg" style={{ width: 140, right: -44, top: 0 }} scale="-1 1" opacity={0.9} origin="0% 0%" />
        <Orn name="arc.webp" motion="sway" scrollOrn="lean" lean="-6deg" style={{ width: 86, right: -42, top: "58%" }} opacity={0.55} origin="50% 0%" />
        <Orn name="sprig.webp" motion="sway" scrollOrn="lean" lean="8deg" style={{ width: 106.3, left: -28.1, bottom: -19.1 }} opacity={0.85} origin="57% 100%" />
        <Orn name="bank.webp" motion="sway" scrollOrn="lean" lean="-8deg" style={{ width: 140, right: -36, bottom: -16 }} opacity={0.9} origin="100% 100%" />
        <Orn name="petal-12.webp" motion="drift" scrollOrn="travel" style={{ width: 60, left: 18, top: "44%" }} opacity={0.6} duration="28s" />
        <Orn name="petal-20.webp" motion="drift" scrollOrn="travel" style={{ width: 32, right: 24, top: "76%" }} opacity={0.6} duration="23s" />
        <StarField seed={12} count={6} />
      </>
    )
  }
  if (variant === "wishes") {
    return (
      <>
        <Orn name="bowl.webp" motion="rock" scrollOrn="rock" style={{ width: 319.4, right: -129.8, top: "calc(40% - 8.1px)" }} opacity={0.12} origin="50% 100%" />
        <Orn name="corner.webp" motion="sway" scrollOrn="lean" lean="8deg" style={{ width: 150, left: -40, top: 0 }} opacity={0.9} origin="0% 0%" />
        <Orn name="strand-b.webp" motion="swing" scrollOrn="swing" style={{ width: 48, right: 6, top: 0 }} opacity={0.95} origin="50% 0%" />
        <Orn name="arc.webp" motion="sway" scrollOrn="lean" lean="-6deg" style={{ width: 84, left: -44, top: "62%" }} scale="-1 1" opacity={0.5} origin="50% 0%" />
        <Orn name="sprig.webp" motion="sway" scrollOrn="lean" lean="8deg" style={{ width: 106.3, left: -28.1, bottom: -19.1 }} opacity={0.85} origin="57% 100%" />
        <Orn name="bank.webp" motion="sway" scrollOrn="lean" lean="-8deg" style={{ width: 140, right: -36, bottom: -16 }} opacity={0.9} origin="100% 100%" />
        <Orn name="petal-03.webp" motion="drift" scrollOrn="travel" style={{ width: 40, right: 20, top: "20%" }} opacity={0.6} duration="25s" />
        <Orn name="petal-12.webp" motion="drift" scrollOrn="travel" style={{ width: 56, left: 16, top: "80%" }} opacity={0.6} duration="29s" />
        <StarField seed={13} count={6} />
      </>
    )
  }
  if (variant === "closing") {
    return (
      <>
        <Orn name="strand-a.webp" motion="swing" scrollOrn="swing" style={{ width: 48, left: 6, top: 0 }} opacity={0.95} origin="50% 0%" />
        <Orn name="strand-b.webp" motion="swing" scrollOrn="swing" style={{ width: 48, right: 6, top: 0 }} opacity={0.95} origin="50% 0%" />
        <Orn name="petal-06.webp" motion="drift" scrollOrn="fall" style={{ width: 48, left: 20, top: "30%" }} opacity={0.6} duration="26s" />
        <Orn name="petal-19.webp" motion="drift" scrollOrn="fall" style={{ width: 56, right: 16, top: "42%" }} opacity={0.55} duration="29s" />
        <Orn name="petal-13.webp" motion="drift" scrollOrn="fall" style={{ width: 30, left: 26, top: "56%" }} opacity={0.6} duration="24s" />
        <Orn name="petal-18.webp" motion="drift" scrollOrn="fall" style={{ width: 12, right: 34, top: "22%" }} opacity={0.8} duration="21s" />
        <Orn name="horizon.webp" motion="float" scrollOrn="foot" style={{ width: 470, left: "calc(50% - 235px)", bottom: -18 }} opacity={1} origin="50% 100%" duration="22s" />
        <Orn name="bowl.webp" motion="rock" scrollOrn="rock" style={{ width: 140.5, left: -34.2, bottom: -18.3 }} opacity={1} origin="50% 100%" />
        <Orn name="bank.webp" motion="sway" scrollOrn="lean" lean="-8deg" style={{ width: 150, right: -36, bottom: -16 }} opacity={1} origin="100% 100%" />
        <StarField seed={15} count={10} />
      </>
    )
  }
  return <StarField seed={1} count={6} />
}

const pad2 = (n: number) => String(n).padStart(2, "0")

function longDate(value: string | null | undefined, lang: Lang): string {
  if (!value) return ""
  const raw = String(value).trim()
  const iso = raw.match(/^(\d{4})-(\d{2})-(\d{2})/)?.[0]
  if (iso) return formatDate(iso, lang)
  const d = new Date(raw)
  if (isNaN(d.getTime())) return ""
  return formatDate(`${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`, lang)
}

function splitDate(value: string | undefined, lang: Lang) {
  if (!value) return { weekday: "", day: "", monthYear: "" }
  const formatted = longDate(value, lang)
  if (!formatted) return { weekday: "", day: "", monthYear: "" }
  const comma = formatted.indexOf(",")
  if (comma < 0) return { weekday: "", day: "", monthYear: formatted }
  const weekday = formatted.slice(0, comma)
  const rest = formatted.slice(comma + 1).trim()
  const parts = rest.split(" ")
  return { weekday, day: parts[0] || "", monthYear: parts.slice(1).join(" ") }
}

function storyLabel(value: string | undefined, lang: Lang): string {
  const raw = (value || "").trim()
  if (!raw) return ""
  const m = raw.match(/^(\d{4})-(\d{2})(?:-\d{2})?$/)
  if (!m) return raw
  const formatted = formatDate(`${m[1]}-${m[2]}-01`, lang)
  return formatted
    .replace(/^[^,]+,?\s*/, "")
    .replace(/^\d+\s+/, "")
    .trim()
}

function useCountdown(iso?: string, sessions?: TemplateProps["sessions"]) {
  const target = useMemo(() => countdownTarget(sessions, iso), [sessions, iso])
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
    d: pad2(Math.floor(diff / 86400000)),
    h: pad2(Math.floor((diff % 86400000) / 3600000)),
    m: pad2(Math.floor((diff % 3600000) / 60000)),
    s: pad2(Math.floor((diff % 60000) / 1000)),
  }
}

type ClockLabels = {
  days: string
  hours: string
  minutes: string
  seconds: string
}

function CountdownClock({
  iso,
  sessions,
  lang,
  labels,
}: {
  iso?: string
  sessions?: TemplateProps["sessions"]
  lang: Lang
  labels: ClockLabels
}) {
  const c = useCountdown(iso, sessions)
  const cells = [
    { key: "days", value: c?.d ?? "00", label: labels.days },
    { key: "hours", value: c?.h ?? "00", label: labels.hours },
    { key: "minutes", value: c?.m ?? "00", label: labels.minutes },
    { key: "seconds", value: c?.s ?? "00", label: labels.seconds },
  ]
  return (
    <div className="ms-clock" aria-label={t("countdownAria", lang)}>
      {cells.map((cell) => (
        <div className="ms-clock__cell ms-reveal ms-reveal--cell" data-ms-reveal key={cell.key}>
          <p className="ms-clock__value">{cell.value}</p>
          <p className="ms-clock__label">{cell.label}</p>
        </div>
      ))}
    </div>
  )
}

function Section({
  section,
  className,
  children,
  ariaLabel,
  seam,
}: {
  section: string
  className: string
  children: ReactNode
  ariaLabel?: string
  seam?: number
}) {
  return (
    <section className={`ms-band ${className}`} data-section={section} aria-label={ariaLabel}>
      {typeof seam === "number" ? <Seam k={seam} /> : null}
      {children}
    </section>
  )
}

export default function MoonlightSapphire(profile: TemplateProps) {
  const lang = normalizeLanguage(profile.language)
  const rootRef = useRef<HTMLDivElement | null>(null)
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const toastTimer = useRef<number | null>(null)
  const openTimer = useRef<number | null>(null)

  const [phase, setPhase] = useState<"shut" | "opening" | "open">("shut")
  const opened = phase === "open"
  const mainVisible = phase !== "shut"
  const [playing, setPlaying] = useState(false)
  const [lightbox, setLightbox] = useState<{ photos: string[]; index: number } | null>(null)
  const [videoPlaying, setVideoPlaying] = useState(false)
  const [toast, setToast] = useState("")

  const tc = profile.template_content || {}
  const gates = profile.feature_gates || {}

  const slots = useMemo(() => flattenPhotos(profile.cover_photos), [profile.cover_photos])
  const cover = slots[0] || coverSlotPhoto(profile)
  const closingPhoto = slots[1] || slots[0] || coverSlotPhoto(profile)
  const groomPhoto = flattenPhotos(profile.groom_photo_url)[0] || cover
  const bridePhoto = flattenPhotos(profile.bride_photo_url)[0] || cover

  const groomName = (profile.groom_name || "").trim() || profile.groom_full_name || (lang === "en" ? "Groom" : "Mempelai Pria")
  const brideName = (profile.bride_name || "").trim() || profile.bride_full_name || (lang === "en" ? "Bride" : "Mempelai Wanita")
  const groomFull = (profile.groom_full_name || "").trim()
  const brideFull = (profile.bride_full_name || "").trim()
  const coupleLabel = [groomName, brideName].filter(Boolean).join(" & ")
  const guestName = profile.guest_name || t("honoredGuest", lang)
  const dateLong = longDate(profile.estimated_wedding_date, lang)

  const stories =
    gates.story !== false && profile.story_visible !== false
      ? (profile.stories || []).filter((s) => s && (s.title || s.description || s.image_url))
      : []
  const events = (profile.sessions || []).filter(Boolean)
  const honored =
    gates.inviting_families !== false && profile.inviting_families_visible !== false
      ? (profile.inviting_families || []).filter((f) => !!f && !!f.trim())
      : []
  const rundown =
    profile.rundown_visible !== false
      ? (profile.rundown || []).filter((i) => i && (i.time || i.description))
      : []
  const dressColors = (profile.dresscode?.colors || []).filter((c) => c && (c.hex || c.name))
  const hasDresscode = profile.dresscode_visible !== false && dressColors.length > 0
  const accounts = profile.gift_section_visible !== false ? (profile.gift_accounts || []).filter(Boolean) : []
  const giftAddress =
    profile.gift_section_visible !== false && gates.gift_address !== false ? profile.gift_address || "" : ""
  const hasGift = accounts.length > 0 || !!giftAddress
  const wishesOn = profile.wish_section_visible !== false

  const film = videoSource(profile.video_url)
  const hasFilm = !!film && gates.video !== false && profile.video_section_visible !== false
  const storyPhotos = useMemo(
    () => stories.map((s) => s.image_url).filter((u): u is string => !!u),
    [stories]
  )
  const gallery = useMemo(() => flattenPhotos(profile.gallery_photos), [profile.gallery_photos])

  const trackUrl = profile.track_url || (profile.template_demo ? ASSETS.defaultMusic : "")
  const hasTrack = !!trackUrl
  const musicStart = Math.max(0, Number(tc.music_start_seconds ?? 0) || 0)
  const musicEnd =
    tc.music_end_seconds == null || tc.music_end_seconds === "" ? null : Number(tc.music_end_seconds)

  const openingTitle = (profile.opening_title || "").trim()
  const openingDescription = (profile.opening_description || "").trim()
  const quoteText = (profile.quote_text || "").trim()
  const quoteSource = (profile.quote_source || "").trim()
  const hasOpening = !!(openingTitle || openingDescription || quoteText || quoteSource)

  const calendarSession =
    events.find((event) => (event.date || "").trim()) ||
    (profile.estimated_wedding_date ? { date: profile.estimated_wedding_date } : undefined)
  const calendarUrl = gcalLink(calendarSession, profile.groom_name || "", profile.bride_name || "")
  const countdownIso = profile.estimated_wedding_date || calendarSession?.date || ""
  const hasCountdown = !!countdownIso
  const countdownDate = longDate(countdownIso, lang)

  const rawTag = (profile.display_name || "").trim()
  const fallbackTag = [profile.groom_name, profile.bride_name]
    .map((n) => (n || "").replace(/[^A-Za-z0-9]/g, ""))
    .filter(Boolean)
    .join("Dan")
  const hashtag = rawTag ? (rawTag.startsWith("#") ? rawTag : `#${rawTag}`) : fallbackTag ? `#${fallbackTag}` : ""

  // Copy defaults: every string is either profile data, an i18n key, or a
  // registered template_content field (see src/lib/templateExtras.ts).
  const coverKicker = (tc.cover_kicker || "").trim() || (lang === "en" ? "Toward Our Happy Day" : "Menuju Hari Bahagia")
  const guestLabel = (tc.cover_guest_label || "").trim() || (lang === "en" ? "Dear," : "Kepada Yth.")
  const openLabel = (tc.open_button || "").trim() || t("openInvitation", lang)
  const openingVideoKicker = (tc.opening_video_kicker || "").trim() || (lang === "en" ? "Opening Film" : "Film Pembuka")
  const openingVideoTitle = (tc.opening_video_title || "").trim() || (lang === "en" ? "A Glimpse of Us" : "Sepenggal Cerita")
  const welcomeInvite = (tc.welcome_invite || "").trim() || (lang === "en" ? "Our Wedding" : "Pernikahan Kami")
  const welcomeMessage =
    (tc.welcome_message || "").trim() ||
    (lang === "en"
      ? "With hearts full of gratitude, we invite you to share in our happy day."
      : "Dengan penuh rasa syukur, kami mengundang Bapak/Ibu/Saudara/i untuk hadir di hari bahagia kami.")
  const openingKicker = (tc.opening_kicker || "").trim() || (lang === "en" ? "A Word of Welcome" : "Kalimat Pembuka")
  const mempelaiTitle = (tc.mempelai_title || "").trim() || (lang === "en" ? "Our Beloved Couple" : "Mempelai Berbahagia")
  const mempelaiIntro =
    (tc.mempelai_intro || "").trim() ||
    (lang === "en"
      ? "By the grace of God, we cordially invite you to celebrate and bless our wedding day."
      : "Dengan memohon rahmat Tuhan Yang Maha Esa, kami bermaksud mengundang Bapak/Ibu/Saudara/i untuk hadir dan memberi restu pada hari bahagia kami.")
  const eventsKicker = (tc.events_kicker || "").trim() || (lang === "en" ? "Where We Celebrate" : "Tempat Kami Merayakan")
  const eventsTitle = (tc.events_title || "").trim() || (lang === "en" ? "The Celebration" : "Rangkaian Acara")
  const mapsLabel = (tc.maps_label || "").trim() || t("viewLocation", lang)
  const eventsVenue = (events.find((event) => (event.venue || "").trim())?.venue || "").trim()
  const countdownKicker = (tc.countdown_kicker || "").trim() || (lang === "en" ? "Save the Date" : "Simpan Tanggalnya")
  const countdownTitle = (tc.countdown_title || "").trim() || (lang === "en" ? "Counting Down" : "Menuju Hari Bahagia")
  const countdownDays = (tc.countdown_days || "").trim() || t("days", lang)
  const countdownHours = (tc.countdown_hours || "").trim() || t("hours", lang)
  const countdownMinutes = (tc.countdown_minutes || "").trim() || t("minutes", lang)
  const countdownSeconds = (tc.countdown_seconds || "").trim() || t("seconds", lang)
  const saveDateLabel = (tc.save_date_label || "").trim() || (lang === "en" ? "Add to Calendar" : "Simpan ke Kalender")
  const saveDateNote =
    (tc.save_date_note || "").trim() ||
    (lang === "en"
      ? "It is an honour for us if you can be present on our special day."
      : "Merupakan kehormatan bagi kami apabila Bapak/Ibu berkenan hadir.")
  const storyKicker = (tc.story_kicker || "").trim() || (lang === "en" ? "From Two Tables Apart" : "Dari dua meja berseberangan")
  const storyTitle = (tc.love_story_title || "").trim() || (lang === "en" ? "Our Journey" : "Perjalanan Kami")
  const rundownKicker = (tc.rundown_kicker || "").trim() || (lang === "en" ? "The Day's Flow" : "Alur Hari Bahagia")
  const rundownTitle = (tc.rundown_title || "").trim() || t("rundownTitle", lang)
  const rundownIntro =
    (tc.rundown_intro || "").trim() ||
    (lang === "en" ? "Here is the order of our celebration." : "Berikut susunan acara di hari bahagia kami.")
  const galleryKicker = (tc.gallery_kicker || "").trim() || (lang === "en" ? "A glimpse of our story" : "Sepenggal cerita kami")
  const galleryTitle = (tc.gallery_title || "").trim() || (lang === "en" ? "Gallery of Memories" : "Galeri Kenangan")
  const videoTitle = (tc.video_title || "").trim() || (lang === "en" ? "Our Film" : "Siaran Langsung")
  const videoIntro =
    (tc.video_intro || "").trim() ||
    (lang === "en" ? "A glimpse of the days before our big day." : "Momen menjelang hari bahagia kami.")
  const videoCta = (tc.video_cta || "").trim() || (lang === "en" ? "Watch the Film" : "Tonton Siaran")
  const videoDate = calendarSession?.date ? longDate(calendarSession.date, lang) : ""
  const videoLead = [videoDate, calendarSession?.time || ""].filter(Boolean).join(" · ") || videoIntro
  const giftTitle = (tc.gift_intro_title || "").trim() || (lang === "en" ? "Wedding Gift" : "Tanda Kasih")
  const giftIntro =
    (tc.gift_intro_description || "").trim() ||
    (lang === "en"
      ? "Your prayers and presence are more than enough for us. Should you wish to send a token of love, here are the details."
      : "Doa dan kehadiran Bapak/Ibu sudah lebih dari cukup bagi kami. Bila berkenan memberi tanda kasih, kami sediakan pilihan berikut.")
  const giftAddressTitle = (tc.gift_address_title || "").trim() || (lang === "en" ? "Send a Gift" : "Kirim Hadiah")
  const copyAccountLabel = (tc.copy_account_button || "").trim() || (lang === "en" ? "Copy Number" : "Salin Nomor")
  const copyAddressLabel = (tc.copy_address_button || "").trim() || (lang === "en" ? "Copy Address" : "Salin Alamat")
  const giftNote =
    (tc.gift_note || "").trim() ||
    (lang === "en"
      ? "Please let us know after sending, so we can thank you."
      : "Mohon konfirmasi setelah mengirim agar kami dapat mengucapkan terima kasih.")
  const dressTitle =
    (tc.dresscode_title || "").trim() || (profile.dresscode?.title || "").trim() || t("secDresscode", lang)
  const dressSub = (profile.dresscode?.title || "").trim()
  const dressNote =
    (profile.dresscode?.description || "").trim() ||
    (tc.dresscode_intro || "").trim() ||
    (lang === "en"
      ? "We would be delighted if you dressed in shades of navy, porcelain blue, sand, or ivory."
      : "Kami akan berbahagia bila Bapak/Ibu berkenan mengenakan busana dengan nuansa biru malam, biru porselen, pasir, atau putih gading.")
  const wishesTitle = (tc.wishes_title || "").trim() || (lang === "en" ? "RSVP & Wishes" : "RSVP & Ucapan")
  const wishesIntro =
    (tc.wishes_intro || "").trim() ||
    (lang === "en"
      ? "Leave a message for us. Every prayer you write will be read with gratitude."
      : "Tinggalkan pesan untuk kami. Setiap doa yang Bapak/Ibu tuliskan akan kami baca.")
  const invitingTitle = (tc.inviting_title || "").trim() || (lang === "en" ? "Our Family" : "Keluarga Kami")
  const closingKicker = (tc.closing_kicker || "").trim() || (lang === "en" ? "Thank You" : "Terima Kasih")
  const closingMessage =
    (tc.closing_message || "").trim() ||
    (lang === "en"
      ? "For the presence and blessing of family and friends, we thank you most sincerely."
      : "Atas kehadiran dan doa restu Bapak/Ibu/Saudara/i, kami sekeluarga mengucapkan terima kasih yang sebesar-besarnya.")

  const wishCopy: WishesCopy = {
    nameLabel: (tc.wishes_name_label || "").trim() || (lang === "en" ? "Name" : "Nama"),
    namePlaceholder: (tc.wishes_name_placeholder || "").trim() || (lang === "en" ? "Your name" : "Nama"),
    whatsappPlaceholder:
      (tc.wishes_whatsapp_placeholder || "").trim() ||
      (lang === "en" ? "WhatsApp number (optional)" : "Nomor WhatsApp (opsional)"),
    attending: (tc.wishes_attending || "").trim() || t("attending", lang),
    notAttending: (tc.wishes_not_attending || "").trim() || t("notAttending", lang),
    guestCount: (tc.wishes_guest_count || "").trim() || (lang === "en" ? "Number of guests" : "Jumlah tamu"),
    decreaseGuests:
      (tc.wishes_decrease_guests || "").trim() ||
      (lang === "en" ? "Decrease guest count" : "Kurangi jumlah tamu"),
    increaseGuests:
      (tc.wishes_increase_guests || "").trim() ||
      (lang === "en" ? "Increase guest count" : "Tambah jumlah tamu"),
    messageLabel: (tc.wishes_message_label || "").trim() || (lang === "en" ? "Wishes & Prayers" : "Ucapan & Doa"),
    messagePlaceholder: (tc.wishes_message_placeholder || "").trim() || (lang === "en" ? "Wishes & prayers" : "Ucapan & doa"),
    submit: (tc.wishes_submit || "").trim() || (lang === "en" ? "Send" : "Kirim"),
    empty: (tc.wishes_empty || "").trim() || (lang === "en" ? "No wishes yet. Be the first." : "Belum ada ucapan. Jadilah yang pertama."),
    loading: (tc.wishes_loading || "").trim() || (lang === "en" ? "Loading wishes..." : "Memuat ucapan..."),
    prev: (tc.wishes_prev || "").trim() || (lang === "en" ? "Previous" : "Sebelumnya"),
    next: (tc.wishes_next || "").trim() || (lang === "en" ? "Next" : "Berikutnya"),
  }

  const footerCredit = profile.brand ? `Wedding by ${profile.brand.name}` : "Wedding by Aksaraa"
  const waHref = `https://wa.me/${brandWhatsapp(profile)}?text=${encodeURIComponent(
    `Halo ${profile.brand?.name || "Aksaraa Wedding"}, saya tertarik membuat undangan digital`
  )}`

  const showGuestDock =
    !profile.preview_mode &&
    !profile.template_demo &&
    opened &&
    lightbox === null &&
    (!!profile.guest_id || (profile.guest_link_strict === false && !!profile.guest_slug)) &&
    !!profile.wedding_profile_id

  const openGate = useCallback(() => {
    if (phase !== "shut") return
    setPhase("opening")
    window.scrollTo(0, 0)
    const audio = audioRef.current
    if (audio) audio.play().then(() => setPlaying(true), () => setPlaying(false))
    if (openTimer.current) window.clearTimeout(openTimer.current)
    openTimer.current = window.setTimeout(() => {
      setPhase("open")
      openTimer.current = null
    }, 2200)
  }, [phase])

  useEffect(() => {
    return () => {
      if (openTimer.current) window.clearTimeout(openTimer.current)
    }
  }, [])

  useEffect(() => {
    document.body.style.overflow = phase === "open" ? "" : "hidden"
    return () => {
      document.body.style.overflow = ""
    }
  }, [phase])

  useEffect(() => {
    if (!mainVisible) return
    const root = rootRef.current
    if (!root) return
    const items = Array.from(root.querySelectorAll<HTMLElement>("[data-ms-reveal]"))
    if (!("IntersectionObserver" in window)) {
      items.forEach((item) => item.classList.add("is-in"))
      return
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return
          entry.target.classList.add("is-in")
          io.unobserve(entry.target)
        })
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.06 }
    )
    items.forEach((item) => io.observe(item))
    return () => io.disconnect()
  }, [mainVisible])

  const stepLightbox = useCallback((delta: number) => {
    setLightbox((value) => {
      if (!value) return value
      const total = value.photos.length
      return total > 0 ? { ...value, index: (value.index + delta + total) % total } : value
    })
  }, [])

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

  useEffect(() => {
    return () => {
      if (toastTimer.current) window.clearTimeout(toastTimer.current)
    }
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

  const clampMusic = (audio: HTMLAudioElement) => {
    const duration = Number.isFinite(audio.duration) ? audio.duration : 0
    const start = Math.min(musicStart, Math.max(0, duration - 0.05))
    if (
      audio.currentTime < start ||
      (musicEnd !== null && Number.isFinite(musicEnd) && audio.currentTime >= musicEnd)
    ) {
      audio.currentTime = start
    }
  }

  const showToast = (text: string) => {
    setToast(text)
    if (toastTimer.current) window.clearTimeout(toastTimer.current)
    toastTimer.current = window.setTimeout(() => setToast(""), 2600)
  }

  const copyValue = (value: string, kind: "account" | "address") => {
    void copyPlainText(value).then((ok) => {
      if (ok) showToast(kind === "account" ? t("accountCopied", lang) : t("copiedToClipboard", lang))
      else showToast(kind === "account" ? t("accountCopyFailed", lang) : t("failedToCopy", lang))
    })
  }

  const countdownLabels: ClockLabels = {
    days: countdownDays,
    hours: countdownHours,
    minutes: countdownMinutes,
    seconds: countdownSeconds,
  }

  const igHref = (value: string) => `https://instagram.com/${value.replace(/^@/, "")}`
  const igLabel = (value: string) => (value.startsWith("@") ? value : `@${value}`)

  return (
    <div
      ref={rootRef}
      className={`ms-root${phase === "open" ? " is-open" : phase === "opening" ? " is-opening" : " is-locked"}`}
      data-fs="awan"
      data-phase={phase}
    >
      {hasTrack && (
        <audio
          ref={audioRef}
          loop
          preload="metadata"
          data-warm-audio
          src={trackUrl}
          onLoadedMetadata={(event) => {
            const audio = event.currentTarget
            if (musicStart > 0 && Number.isFinite(audio.duration)) {
              audio.currentTime = Math.min(musicStart, Math.max(0, audio.duration - 0.05))
            }
          }}
          onTimeUpdate={(event) => clampMusic(event.currentTarget)}
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
        />
      )}

      {hasTrack && mainVisible && (
        <button
          type="button"
          className={`ms-music${playing ? " is-playing" : ""}`}
          onClick={toggleMusic}
          aria-label={playing ? t("pauseMusic", lang) : t("playMusic", lang)}
          aria-pressed={playing}
        >
          {playing ? (
            <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true">
              <rect x="6" y="4" width="4" height="16" rx="1" />
              <rect x="14" y="4" width="4" height="16" rx="1" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true">
              <path d="M9 18V6l10-2v12" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
              <circle cx="7" cy="18" r="2.4" />
              <circle cx="17" cy="16" r="2.4" />
            </svg>
          )}
        </button>
      )}

      {/* 1 — Cover */}
      <div
        className="ms-gate"
        role="dialog"
        aria-modal="true"
        aria-label={openLabel}
        data-section="cover"
      >
        <div className="ms-gate__inner">
          <div className="ms-gate__scene" aria-hidden="true">
            <Orn
              name="strand-a.webp"
              motion="swing"
              scrollOrn="still"
              style={{ width: 28, left: 4, top: 0 }}
              opacity={0.95}
              origin="50% 0%"
              loading="eager"
              duration="10s"
            />
            <Orn
              name="lantern.webp"
              motion="swing"
              scrollOrn="still"
              style={{ width: 28, right: 4, top: 0 }}
              opacity={0.95}
              origin="50% 0%"
              loading="eager"
              duration="12s"
            />
            <StarField seed={1} count={8} />
          </div>

          <p className="ms-kicker ms-gate__kicker">{coverKicker}</p>

          <div className="ms-gate__hero">
            <span className="ms-gate__halo" aria-hidden="true" />
            <div className="ms-gate__photo">
              <span className="ms-photo__halo ms-gate__photoGlow" aria-hidden="true" />
              <div className="ms-circle ms-circle--gold ms-gate__circle">
                <img className="ms-breathe-photo" src={cover} alt={coupleLabel} loading="eager" draggable={false} />
              </div>
            </div>
            <Orn
              name="bank.webp"
              motion="sway"
              scrollOrn="still"
              style={{ width: 200, left: "calc(50% + var(--ms-d) / 2 - 127px)", top: "calc(var(--ms-d) - 78px)" }}
              opacity={1}
              origin="100% 100%"
              loading="eager"
              duration="14s"
            />
            <Orn
              name="sprig.webp"
              motion="sway"
              scrollOrn="still"
              style={{
                width: 110.6,
                left: "calc(calc(50% - var(--ms-d) / 2 - 49px) - 2.2px)",
                top: "calc(calc(var(--ms-d) + 16px) - 3.9px)",
              }}
              opacity={1}
              origin="57% 100%"
              loading="eager"
              duration="12s"
            />
            <Orn
              name="petal-05.webp"
              motion="drift"
              scrollOrn="still"
              style={{ width: 30, left: "calc(50% - var(--ms-d) / 2 - 15px)", top: "calc(var(--ms-d) + 34px)" }}
              opacity={0.8}
              loading="eager"
              duration="24s"
            />
            <Orn
              name="petal-14.webp"
              motion="drift"
              scrollOrn="still"
              style={{ width: 26, left: "calc(50% - 75px)", top: "calc(var(--ms-d) + 26px)" }}
              opacity={0.6}
              loading="eager"
              duration="29s"
            />
            <Orn
              name="petal-09.webp"
              motion="drift"
              scrollOrn="still"
              style={{ width: 28, left: "calc(50% + 95px)", top: "calc(var(--ms-d) + 50px)" }}
              opacity={0.7}
              loading="eager"
              duration="27s"
            />
            <StarField seed={2} count={8} />
          </div>

          <div className="ms-gate__namesWrap">
            <h1 className="ms-gate__names">
              <span className="ms-gate__name">{groomName}</span>
              <em className="ms-gate__amp">&amp;</em>
              <span className="ms-gate__name">{brideName}</span>
            </h1>
            {dateLong && (
              <div className="ms-gate__dateRow">
                <span className="ms-gate__line" aria-hidden="true" />
                <p className="ms-gate__date">{dateLong}</p>
                <span className="ms-gate__line" aria-hidden="true" />
              </div>
            )}
            <div className="ms-gate__guest">
              <span className="ms-gate__guestLabel">{guestLabel}</span>
              <strong className="ms-gate__guestName">{guestName}</strong>
            </div>
            <div className="ms-gate__cta">
              <button type="button" className="ms-btn ms-btn--gold ms-gate__open" onClick={openGate}>
                {openLabel}
              </button>
            </div>
          </div>
          <span className="ms-gate__signature">{footerCredit}</span>
        </div>
      </div>

      <main className="ms-invitation" aria-hidden={!mainVisible}>
        {/* 2 — Opening video */}
        {hasFilm && (
          <Section section="opening-video" className="ms-opening" ariaLabel={openingVideoTitle}>
            <div className="ms-opening__inner">
              <div className="ms-opening__head">
                <p className="ms-kicker">{openingVideoKicker}</p>
                <h2 className="ms-opening__title">{openingVideoTitle}</h2>
              </div>
              <div className="ms-opening__frame">
                {mainVisible && film ? (
                  film.kind === "file" ? (
                    <video
                      src={film.src}
                      autoPlay
                      muted
                      loop
                      playsInline
                      controls
                      preload="metadata"
                      poster={cover}
                    />
                  ) : (
                    <iframe
                      src={film.src}
                      title={openingVideoTitle}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      allowFullScreen
                    />
                  )
                ) : (
                  <img src={cover} alt="" aria-hidden="true" />
                )}
              </div>
            </div>
          </Section>
        )}

        {/* 3 — Welcome */}
        <Section section="welcome" className="ms-welcome" ariaLabel={welcomeInvite}>
          <BandOrnaments variant="welcome" />
          <div className="ms-band__inner ms-welcome__inner">
            <div className="ms-welcome__body">
              <p className="ms-kicker ms-welcome__o-eyebrow">{welcomeInvite}</p>
              <h2 className="ms-welcome__names">
                <span className="ms-welcome__n1 ms-welcome__name">
                  <span>{groomName}</span>
                </span>
                <em className="ms-welcome__n2 ms-welcome__amp">&amp;</em>
                <span className="ms-welcome__n3 ms-welcome__name">
                  <span>{brideName}</span>
                </span>
              </h2>
              {dateLong && (
                <div className="ms-welcome__dateRow">
                  <span className="ms-welcome__o-line ms-welcome__dateLine" aria-hidden="true" />
                  <p className="ms-welcome__o-date ms-welcome__date">{dateLong}</p>
                  <span className="ms-welcome__o-line ms-welcome__dateLine" aria-hidden="true" />
                </div>
              )}
              <div className="ms-welcome__moonArea">
                <span className="ms-welcome__o-halo ms-welcome__halo" aria-hidden="true" />
                <Orn
                  name="horizon.webp"
                  motion="float"
                  scrollOrn="still"
                  style={{
                    width: "calc(var(--ms-d) * 1.517)",
                    left: "calc(50% - var(--ms-d) * .8227)",
                    top: "calc(var(--ms-d) * .0947)",
                  }}
                  opacity={1}
                  loading="eager"
                  duration="21s"
                />
                <div className="ms-welcome__moonClip">
                  <div className="ms-welcome__moonCircle ms-welcome__o-moon">
                    <span className="ms-welcome__moonGlow ms-welcome__o-glow" aria-hidden="true" />
                    <div className="ms-circle ms-circle--gold ms-welcome__circle">
                      <img className="ms-breathe-photo" src={cover} alt={coupleLabel} loading="eager" draggable={false} />
                    </div>
                  </div>
                </div>
                <Orn
                  name="bank.webp"
                  motion="sway"
                  scrollOrn="still"
                  className="ms-welcome__o-flower"
                  style={{ width: 160, left: "calc(50% - 209px)", top: "calc(var(--ms-d) / 2 + 90px)" }}
                  scale="-1 1"
                  opacity={1}
                  origin="100% 100%"
                  loading="eager"
                  duration="14s"
                />
                <Orn
                  name="sprig.webp"
                  motion="sway"
                  scrollOrn="still"
                  className="ms-welcome__o-flower"
                  style={{
                    width: 123.3,
                    left: "calc(50% + 81.5px)",
                    top: "calc(var(--ms-d) / 2 + 86px - 4.3px)",
                  }}
                  scale="-1 1"
                  opacity={1}
                  origin="57% 100%"
                  loading="eager"
                  duration="12s"
                />
              </div>
              <p className="ms-prose ms-center ms-welcome__o-late ms-welcome__msg">{welcomeMessage}</p>
            </div>
          </div>
        </Section>

        {/* 4 — Kalimat pembuka */}
        {hasOpening && (
          <Section section="opening" className="ms-band--glow ms-quote" ariaLabel={t("secOpening", lang)} seam={0.06}>
            <BandOrnaments variant="quote" />
            <div className="ms-band__inner">
              <div className="ms-quote__bowl ms-reveal" data-ms-reveal>
                <img
                  src={ART.bowl}
                  alt=""
                  aria-hidden="true"
                  loading="lazy"
                  width={600}
                  height={585}
                />
              </div>
              {openingTitle && (
                <div className="ms-head ms-reveal" data-ms-reveal>
                  <p className="ms-kicker">{openingKicker}</p>
                  <h2 className="ms-heading">{openingTitle}</h2>
                  <img
                    className="ms-rule"
                    src={ART.crescentRule}
                    alt=""
                    aria-hidden="true"
                    loading="lazy"
                    width={340}
                    height={109}
                  />
                </div>
              )}
              {openingDescription && (
                <p className="ms-prose ms-center ms-quote__text ms-reveal" data-ms-reveal>
                  {openingDescription}
                </p>
              )}
              {quoteText && (
                <blockquote className="ms-verse ms-reveal" data-ms-reveal>
                  <p className="ms-verse__text">{quoteText}</p>
                  {quoteSource && <cite className="ms-verse__source">{quoteSource}</cite>}
                </blockquote>
              )}
            </div>
          </Section>
        )}

        {/* 5 — Mempelai */}
        <Section section="couple" className="ms-couple" ariaLabel={mempelaiTitle} seam={0.15}>
          <BandOrnaments variant="couple" />
          <div className="ms-band__inner">
            <BandHeading title={mempelaiTitle} />
            <p className="ms-prose ms-center ms-couple__intro ms-reveal" data-ms-reveal>
              {mempelaiIntro}
            </p>
            <div className="ms-couple__grid">
              <article className="ms-person ms-person--bride ms-reveal ms-reveal--from-l" data-ms-reveal>
                <p className="ms-person__short">{brideName}</p>
                {brideFull && brideFull !== brideName && <p className="ms-person__full">{brideFull}</p>}
                {profile.bride_parents && <p className="ms-person__parents">{profile.bride_parents}</p>}
                {profile.bride_instagram && (
                  <span className="ms-person__ig">
                    <a
                      className="ms-btn ms-btn--ig"
                      href={igHref(profile.bride_instagram)}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={`Instagram ${igLabel(profile.bride_instagram)}`}
                    >
                      <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                        <rect x="3" y="3" width="18" height="18" rx="5" />
                        <circle cx="12" cy="12" r="4" />
                        <circle cx="17.2" cy="6.8" r="1" fill="currentColor" stroke="none" />
                      </svg>
                      <span>{igLabel(profile.bride_instagram)}</span>
                    </a>
                  </span>
                )}
              </article>

              <div className="ms-couple__photos">
                <figure className="ms-couple__photo ms-couple__photo--bride ms-reveal ms-reveal--rise-b" data-ms-reveal>
                  <span className="ms-photo__halo" aria-hidden="true" />
                  <div className="ms-circle ms-circle--gold">
                    <img src={bridePhoto} alt={brideFull || brideName} loading="lazy" />
                  </div>
                </figure>
                <figure className="ms-couple__photo ms-couple__photo--groom ms-reveal ms-reveal--rise-g" data-ms-reveal>
                  <span className="ms-photo__halo" aria-hidden="true" />
                  <div className="ms-circle ms-circle--gold">
                    <img src={groomPhoto} alt={groomFull || groomName} loading="lazy" />
                  </div>
                </figure>
                <img
                  className="ms-couple__crest ms-reveal ms-reveal--crest"
                  src={ART.crest}
                  alt=""
                  aria-hidden="true"
                  loading="lazy"
                  width={130}
                  height={128}
                  data-ms-reveal
                />
              </div>

              <article className="ms-person ms-person--groom ms-reveal ms-reveal--from-r" data-ms-reveal>
                <p className="ms-person__short">{groomName}</p>
                {groomFull && groomFull !== groomName && <p className="ms-person__full">{groomFull}</p>}
                {profile.groom_parents && <p className="ms-person__parents">{profile.groom_parents}</p>}
                {profile.groom_instagram && (
                  <span className="ms-person__ig">
                    <a
                      className="ms-btn ms-btn--ig"
                      href={igHref(profile.groom_instagram)}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={`Instagram ${igLabel(profile.groom_instagram)}`}
                    >
                      <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                        <rect x="3" y="3" width="18" height="18" rx="5" />
                        <circle cx="12" cy="12" r="4" />
                        <circle cx="17.2" cy="6.8" r="1" fill="currentColor" stroke="none" />
                      </svg>
                      <span>{igLabel(profile.groom_instagram)}</span>
                    </a>
                  </span>
                )}
              </article>
            </div>
          </div>
        </Section>

        {/* 6 — Event */}
        {events.length > 0 && (
          <Section section="events" className="ms-events" ariaLabel={eventsTitle} seam={0.23}>
            <BandOrnaments variant="events" />
            <div className="ms-band__inner">
              <BandHeading kicker={eventsKicker} title={eventsTitle} />
              {eventsVenue && <p className="ms-events__venue ms-reveal" data-ms-reveal>{eventsVenue}</p>}
              <div className="ms-events__list">
                {events.map((event, index) => {
                  const parts = splitDate(event.date, lang)
                  return (
                    <div className="ms-events__item" key={`${event.name || "event"}-${index}`}>
                      {index > 0 && (
                        <div className="ms-events__rule ms-reveal" data-ms-reveal>
                          <img
                            src={ART.moonRule}
                            alt=""
                            aria-hidden="true"
                            loading="lazy"
                            width={460}
                            height={91}
                          />
                        </div>
                      )}
                      <article
                        className={`ms-event ms-reveal${index % 2 === 0 ? " ms-reveal--left" : " ms-reveal--right"}`}
                        data-ms-reveal
                      >
                        <span className="ms-event__moon" aria-hidden="true">
                          <span className="ms-event__moon-glow" />
                          <Moon k={index % 2 === 0 ? 0.5 : 1} kf={0} wax className="ms-moon--event" />
                        </span>
                        <h3 className="ms-event__name">{event.name || t("weddingEventFallback", lang)}</h3>
                        <span className="ms-event__line" aria-hidden="true" />
                        {parts.weekday && <p className="ms-kicker">{parts.weekday}</p>}
                        {parts.day && <p className="ms-event__day">{parts.day}</p>}
                        {parts.monthYear && <p className="ms-kicker">{parts.monthYear}</p>}
                        {event.time && <p className="ms-event__time">{event.time}</p>}
                        {event.venue && <p className="ms-event__venueName">{event.venue}</p>}
                        {event.address && <p className="ms-prose ms-event__address">{event.address}</p>}
                        {event.maps_url && (
                          <div className="ms-event__cta">
                            <a className="ms-btn ms-btn--outline" href={event.maps_url} target="_blank" rel="noreferrer">
                              {mapsLabel}
                            </a>
                          </div>
                        )}
                      </article>
                    </div>
                  )
                })}
              </div>
            </div>
          </Section>
        )}

        {/* 7 — Countdown */}
        {hasCountdown && (
          <Section section="countdown" className="ms-band--glow ms-countdown" ariaLabel={countdownTitle} seam={0.32}>
            <BandOrnaments variant="countdown" />
            <div className="ms-band__inner">
              <p className="ms-kicker ms-reveal" data-ms-reveal>
                {countdownKicker}
              </p>
              {countdownDate && (
                <p className="ms-countdown__date ms-reveal" data-ms-reveal>
                  {countdownDate.replace(",", " · ")}
                </p>
              )}
              <div className="ms-countdown__dialWrap">
                <div className="ms-countdown__dial ms-reveal ms-reveal--dial" data-ms-reveal>
                  <img
                    className="ms-countdown__oval"
                    src={ART.oval}
                    alt=""
                    aria-hidden="true"
                    loading="lazy"
                    width={600}
                    height={886}
                  />
                  <CountdownClock
                    iso={countdownIso}
                    sessions={profile.sessions}
                    lang={lang}
                    labels={countdownLabels}
                  />
                </div>
              </div>
              {calendarUrl && (
                <div className="ms-countdown__cta ms-reveal" data-ms-reveal>
                  <a className="ms-btn ms-btn--gold" href={calendarUrl} target="_blank" rel="noreferrer">
                    {saveDateLabel}
                  </a>
                </div>
              )}
              <p className="ms-prose ms-center ms-countdown__note ms-reveal" data-ms-reveal>
                {saveDateNote}
              </p>
            </div>
          </Section>
        )}

        {/* 8 — Love story */}
        {stories.length > 0 && (
          <Section section="story" className="ms-story" ariaLabel={storyTitle} seam={0.4}>
            <BandOrnaments variant="story" />
            <div className="ms-band__inner">
              <BandHeading kicker={storyKicker} title={storyTitle} />
              <ol className="ms-story__list">
                {stories.map((story, index) => {
                  const label = storyLabel(story.year, lang)
                  const photoAt = story.image_url ? storyPhotos.indexOf(story.image_url) : -1
                  const moonK = stories.length <= 1 ? 1 : 0.08 + (index / (stories.length - 1)) * 0.92
                  const moonKf = index >= Math.floor(stories.length / 2) ? 0.5 : 0
                  return (
                    <li className="ms-story__item ms-reveal" data-ms-reveal key={`${story.title || "story"}-${index}`}>
                      <div className="ms-story__mark">
                        <span className="ms-story__glow" aria-hidden="true" />
                        {story.image_url && photoAt >= 0 ? (
                          <button
                            type="button"
                            className="ms-story__photo"
                            onClick={() => setLightbox({ photos: storyPhotos, index: photoAt })}
                            aria-label={tf("openPhoto", lang, { n: photoAt + 1, total: storyPhotos.length })}
                          >
                            <img src={story.image_url} alt="" loading="lazy" />
                          </button>
                        ) : (
                          <Moon k={moonK} kf={moonKf} wax className="ms-moon--story" />
                        )}
                      </div>
                      {label && <p className="ms-kicker ms-story__when">{label}</p>}
                      {story.title && <h3 className="ms-story__title">{story.title}</h3>}
                      {story.description && <p className="ms-prose ms-story__desc">{story.description}</p>}
                    </li>
                  )
                })}
              </ol>
            </div>
          </Section>
        )}

        {/* 9 — Rundown */}
        {rundown.length > 0 && (
          <Section section="rundown" className="ms-rundown" ariaLabel={rundownTitle} seam={0.49}>
            <BandOrnaments variant="rundown" />
            <div className="ms-band__inner">
              <BandHeading kicker={rundownKicker} title={rundownTitle} />
              <p className="ms-prose ms-center ms-rundown__intro ms-reveal" data-ms-reveal>
                {rundownIntro}
              </p>
              <ol className="ms-rundown__list">
                {rundown.map((item, index) => (
                  <li className="ms-rundown__row ms-reveal" data-ms-reveal key={`${item.time || "row"}-${index}`}>
                    <span className="ms-rundown__dot" aria-hidden="true" />
                    {item.time && <p className="ms-rundown__time">{item.time}</p>}
                    {item.description && <p className="ms-rundown__desc">{item.description}</p>}
                  </li>
                ))}
              </ol>
            </div>
          </Section>
        )}

        {/* 10 — Gallery */}
        {gallery.length > 0 && (
          <Section section="gallery" className="ms-band--glow ms-gallery" ariaLabel={galleryTitle} seam={0.57}>
            <BandOrnaments variant="gallery" />
            <div className="ms-band__inner">
              <BandHeading kicker={galleryKicker} title={galleryTitle} />
              <div className={`ms-gallery__wrap${gallery.length === 1 ? " ms-gallery__wrap--single" : ""}`}>
                <div className={`ms-gallery__grid${gallery.length === 1 ? " ms-gallery__grid--single" : ""}`}>
                  {gallery.map((url, index) => {
                    const left = index % 2 === 0
                    return (
                      <button
                        key={`${url}-${index}`}
                        type="button"
                        className={`ms-tile ms-tile--${left ? "l" : "r"} ms-reveal ms-reveal--tile-${left ? "l" : "r"}`}
                        style={{
                          gridArea: `${index + 1} / ${left ? 1 : 2} / span 2 / ${left ? 3 : 4}`,
                        }}
                        onClick={() => setLightbox({ photos: gallery, index })}
                        aria-label={tf("openPhoto", lang, { n: index + 1, total: gallery.length })}
                        data-ms-reveal
                      >
                        <span className="ms-tile__halo" aria-hidden="true" />
                        <span className="ms-circle ms-circle--gold ms-tile__circle">
                          <img src={url} alt="" loading="lazy" />
                        </span>
                      </button>
                    )
                  })}
                </div>
              </div>
            </div>
          </Section>
        )}

        {/* 11 — Video */}
        {hasFilm && (
          <Section section="video" className="ms-film" ariaLabel={videoTitle} seam={0.66}>
            <BandOrnaments variant="video" />
            <div className="ms-band__inner">
              <BandHeading title={videoTitle} />
              {videoLead && (
                <p className="ms-prose ms-center ms-film__lead ms-reveal" data-ms-reveal>
                  {videoLead}
                </p>
              )}
              <div className="ms-film__fringe ms-reveal" data-ms-reveal>
                <img
                  src={ART.fringe}
                  alt=""
                  aria-hidden="true"
                  loading="lazy"
                  width={820}
                  height={187}
                />
              </div>
              <div className="ms-screen ms-reveal ms-reveal--screen" data-ms-reveal>
                {mainVisible && videoPlaying && film ? (
                  <div className="ms-screen__player">
                    {film.kind === "file" ? (
                      <video
                        src={film.src}
                        autoPlay
                        muted
                        loop
                        playsInline
                        controls
                        preload="metadata"
                        poster={cover}
                      />
                    ) : (
                      <iframe
                        src={film.src}
                        title={videoTitle}
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                        allowFullScreen
                      />
                    )}
                  </div>
                ) : (
                  <button
                    type="button"
                    className="ms-screen__poster"
                    onClick={() => setVideoPlaying(true)}
                    aria-label={t("playFilm", lang)}
                  >
                    <img src={cover} alt="" aria-hidden="true" loading="lazy" />
                    <span className="ms-screen__play" aria-hidden="true">
                      <span className="ms-screen__triangle" />
                    </span>
                  </button>
                )}
              </div>
              {hashtag && (
                <p className="ms-kicker ms-film__tag ms-reveal" data-ms-reveal>
                  {hashtag}
                </p>
              )}
              {profile.video_url && (
                <div className="ms-film__cta ms-reveal" data-ms-reveal>
                  <a
                    className="ms-btn ms-btn--gold"
                    href={profile.video_url}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {videoCta}
                  </a>
                </div>
              )}
            </div>
          </Section>
        )}

        {/* 12 — Wedding gift */}
        {hasGift && (
          <Section section="gift" className="ms-gift" ariaLabel={giftTitle} seam={0.74}>
            <BandOrnaments variant="gift" />
            <div className="ms-band__inner">
              <BandHeading title={giftTitle} />
              <p className="ms-prose ms-center ms-gift__intro ms-reveal" data-ms-reveal>
                {giftIntro}
              </p>
              {accounts.length > 0 && (
                <div className="ms-gift__cards">
                  {accounts.map((account, index) => (
                    <div className="ms-card ms-gift__card ms-reveal" data-ms-reveal key={`${account.account_number || "acc"}-${index}`}>
                      <span className="ms-gift__moon" aria-hidden="true">
                        <Moon k={1} />
                      </span>
                      {account.provider_name && <p className="ms-kicker ms-gift__bank">{account.provider_name}</p>}
                      {account.account_number && <p className="ms-gift__number">{account.account_number}</p>}
                      {account.account_name && <p className="ms-gift__holder">{account.account_name}</p>}
                      {account.account_number && (
                        <div className="ms-gift__copy">
                          <button
                            type="button"
                            className="ms-btn ms-btn--outline"
                            onClick={() => copyValue(account.account_number!, "account")}
                          >
                            {copyAccountLabel}
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
              {giftAddress && (
                <div className="ms-card ms-gift__address ms-reveal" data-ms-reveal>
                  <p className="ms-kicker ms-gift__addrTitle">{giftAddressTitle}</p>
                  {profile.gift_address_name && <p className="ms-gift__holder">{profile.gift_address_name}</p>}
                  <p className="ms-gift__addr">{giftAddress}</p>
                  <div className="ms-gift__copy">
                    <button type="button" className="ms-btn ms-btn--outline" onClick={() => copyValue(giftAddress, "address")}>
                      {copyAddressLabel}
                    </button>
                  </div>
                </div>
              )}
              <p className="ms-prose ms-center ms-gift__note ms-reveal" data-ms-reveal>
                {giftNote}
              </p>
            </div>
          </Section>
        )}

        {/* 13 — Dress code */}
        {hasDresscode && (
          <Section section="dresscode" className="ms-band--glow ms-dress" ariaLabel={dressTitle} seam={0.83}>
            <BandOrnaments variant="dress" />
            <div className="ms-band__inner">
              <BandHeading title={dressTitle} />
              {dressSub && dressSub !== dressTitle && (
                <p className="ms-kicker ms-dress__sub ms-reveal" data-ms-reveal>
                  {dressSub}
                </p>
              )}
              <div className="ms-dress__traywrap">
                <div className="ms-dress__tray ms-reveal ms-reveal--tray" data-ms-reveal>
                  <span className="ms-dress__traybg" aria-hidden="true" />
                  <span className="ms-dress__arc" aria-hidden="true" />
                  {dressColors.map((color, index) => {
                    const inner = dressColors.length > 1 && index > 0 && index < dressColors.length - 1
                    return (
                      <span
                        key={`${color.hex || color.name}-${index}`}
                        className="ms-swatch ms-reveal ms-reveal--swatch"
                        title={color.name || undefined}
                        style={{
                          background: color.hex || "#101B3A",
                          marginTop: inner ? -14.8 : -6.1,
                        }}
                        data-ms-reveal
                      />
                    )
                  })}
                </div>
              </div>
              <p className="ms-prose ms-center ms-dress__note ms-reveal" data-ms-reveal>
                {dressNote}
              </p>
            </div>
          </Section>
        )}

        {/* 14 — Wishes */}
        {wishesOn && (
          <Section section="wishes" className="ms-band--glow ms-wishes" ariaLabel={wishesTitle} seam={0.91}>
            <BandOrnaments variant="wishes" />
            <div className="ms-band__inner">
              <BandHeading title={wishesTitle} />
              <p className="ms-prose ms-center ms-wishes__intro ms-reveal" data-ms-reveal>
                {wishesIntro}
              </p>
              <Wishes
                weddingProfileId={profile.wedding_profile_id}
                guestId={profile.guest_id}
                guestName={profile.guest_name}
                guestLinkStrict={profile.guest_link_strict}
                coupleName={coupleLabel}
                language={profile.language}
                copy={wishCopy}
              />
            </div>
          </Section>
        )}

        {/* 15 — Turut mengundang */}
        {honored.length > 0 && (
          <Section section="inviting" className="ms-band--glow ms-family" ariaLabel={invitingTitle} seam={0.96}>
            <BandOrnaments variant="family" />
            <div className="ms-band__inner">
              <BandHeading title={invitingTitle} />
              <div className="ms-family__list">
                {honored.map((family, index) => (
                  <div className="ms-family__item ms-reveal" data-ms-reveal key={`${family}-${index}`}>
                    {index > 0 && (
                      <span className="ms-family__star" aria-hidden="true">
                        <span className="ms-family__diamond" />
                      </span>
                    )}
                    <p className="ms-family__value">{family}</p>
                  </div>
                ))}
              </div>
            </div>
          </Section>
        )}

        {/* 16 — Closing */}
        <Section section="closing" className="ms-closing" ariaLabel={closingKicker}>
          <BandOrnaments variant="closing" />
          <div className="ms-band__inner">
            <div className="ms-closing__photoWrap ms-reveal" data-ms-reveal>
              <div className="ms-closing__photo">
                <span className="ms-closing__halo" aria-hidden="true" />
                <span className="ms-closing__ring" aria-hidden="true">
                  <img
                    src={ART.ring}
                    alt=""
                    aria-hidden="true"
                    loading="lazy"
                    width={720}
                    height={800}
                  />
                </span>
                <Orn
                  name="medallion.webp"
                  motion="float"
                  scrollOrn="bloom"
                  className="ms-closing__bloom"
                  style={{ width: 100, left: 0, top: -1.9 }}
                  opacity={1}
                />
                <div className="ms-closing__circleWrap">
                  <span className="ms-closing__glow" aria-hidden="true" />
                  <div className="ms-circle ms-circle--gold">
                    <img src={closingPhoto} alt={coupleLabel} loading="lazy" />
                  </div>
                </div>
              </div>
            </div>
            <p className="ms-prose ms-center ms-closing__message ms-reveal" data-ms-reveal>
              {closingMessage}
            </p>
            <p className="ms-kicker ms-closing__kicker ms-reveal" data-ms-reveal>
              {closingKicker}
            </p>
            <div className="ms-closing__rule ms-reveal" data-ms-reveal>
              <img
                src={ART.moonRule}
                alt=""
                aria-hidden="true"
                loading="lazy"
                width={460}
                height={91}
              />
            </div>
            <h2 className="ms-closing__names ms-reveal" data-ms-reveal>
              <span>{groomName}</span>
              <em>&amp;</em>
              <span>{brideName}</span>
            </h2>
            {hashtag && (
              <p className="ms-kicker ms-closing__tag ms-reveal" data-ms-reveal>
                {hashtag}
              </p>
            )}
            <footer className="tpl-footer ms-footer ms-reveal" data-ms-reveal>
              <a
                className="tpl-footer__link ms-footer__link"
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={t("contactWhatsapp", lang)}
              >
                <BrandFooterMark
                  profile={profile}
                  fallbackLogo={ASSETS.galeriEnvelope.aksaraaLogo}
                  badgeClassName="tpl-footer__badge ms-footer__badge"
                  logoClassName="tpl-footer__logo ms-footer__logo"
                  ctaClassName="tpl-footer__cta ms-footer__cta"
                >
                  {footerCredit}
                </BrandFooterMark>
              </a>
              <p className="tpl-footer__text ms-footer__text">
                {`© ${new Date().getFullYear()} ${coupleLabel}. ${t("allRightsReserved", lang)}`}
              </p>
            </footer>
          </div>
        </Section>
      </main>

      {lightbox !== null && lightbox.photos[lightbox.index] && (
        <div
          className="ms-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={t("photoViewer", lang)}
          onClick={(event) => {
            if (event.target === event.currentTarget) setLightbox(null)
          }}
        >
          <button
            type="button"
            className="ms-lightbox__close"
            onClick={() => setLightbox(null)}
            aria-label={t("closeViewer", lang)}
          >
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
          {lightbox.photos.length > 1 && (
            <button
              type="button"
              className="ms-lightbox__nav ms-lightbox__nav--prev"
              onClick={() => stepLightbox(-1)}
              aria-label={t("previousPhoto", lang)}
            >
              <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M15 5l-7 7 7 7" />
              </svg>
            </button>
          )}
          <img className="ms-lightbox__img" src={lightbox.photos[lightbox.index]} alt="" />
          {lightbox.photos.length > 1 && (
            <button
              type="button"
              className="ms-lightbox__nav ms-lightbox__nav--next"
              onClick={() => stepLightbox(1)}
              aria-label={t("nextPhoto", lang)}
            >
              <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M9 5l7 7-7 7" />
              </svg>
            </button>
          )}
        </div>
      )}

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
          bottom={88}
          language={profile.language}
        />
      )}

      {toast && (
        <div className="ms-toast" role="status">
          {toast}
        </div>
      )}
    </div>
  )
}
