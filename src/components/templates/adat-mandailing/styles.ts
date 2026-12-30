import type { CSSProperties } from "react"
import { AM_ART } from "./assets"

// Palette copied 1:1 from the Mandailing reference (merah bulang & gading).
export const AM = {
  ivory: "#F3E7D1",
  blush: "#F2DDCE",
  card: "#FFF9EF",
  red: "#A3211C",
  redDeep: "#7D1511",
  gold: "#C8962F",
  goldSoft: "#E9C877",
  ink: "#2E1A14",
  inkSoft: "#5A3B31",
  redInk: "#951C17",
  creamInk: "#FBEFD9",
  creamSoft: "rgba(251,239,217,.88)",
  rule: "rgba(46,26,20,.2)",
  field: "#FFFFFF",
  fieldLine: "rgba(46,26,20,.28)",
  error: "#A3211C",
  placeholder: "#E9D9BF",
} as const

export const AM_SHADOW = "0 1px 2px rgba(46,26,20,.16), 0 10px 22px rgba(46,26,20,.18)"

export const AM_FONT = {
  script: "var(--font-baloo2), 'Nunito Sans', sans-serif",
  body: "var(--font-nunitosans), 'Nunito Sans', sans-serif",
  mono: "var(--font-robotomono), ui-monospace, monospace",
} as const

export function amScript(size: number, color: string = AM.ink, weight = 600, lh = 1.1): CSSProperties {
  return {
    fontFamily: AM_FONT.script,
    fontWeight: weight,
    fontSize: `${size}px`,
    lineHeight: lh,
    letterSpacing: 0,
    color,
    fontVariantNumeric: "lining-nums",
  }
}

export function amCaps(size: number, tracking: number, color: string = AM.ink, lh = 1.35): CSSProperties {
  return {
    margin: 0,
    fontFamily: AM_FONT.body,
    fontSize: `${Math.max(9.5, size)}px`,
    fontWeight: 700,
    lineHeight: lh,
    letterSpacing: `${tracking}em`,
    textIndent: `${tracking}em`,
    textTransform: "uppercase",
    color,
    fontVariantNumeric: "lining-nums",
  }
}

export function amBody(size = 15, color: string = AM.inkSoft, lh = 1.7): CSSProperties {
  return {
    fontFamily: AM_FONT.body,
    fontSize: `${size}px`,
    fontWeight: 500,
    lineHeight: lh,
    color,
  }
}

export function amPaper(tone: "ivory" | "blush"): CSSProperties {
  return {
    backgroundColor: tone === "ivory" ? AM.ivory : AM.blush,
    backgroundImage: `url(${AM_ART.paper})`,
    backgroundSize: "450px auto",
    backgroundRepeat: "repeat",
    backgroundBlendMode: tone === "ivory" ? "normal" : "multiply",
  }
}

// Red-bordered paper card with a gold inner rule.
export const AM_CARD: CSSProperties = {
  position: "relative",
  boxSizing: "border-box",
  background: AM.card,
  border: `2.2px solid ${AM.red}`,
  borderRadius: 18,
  boxShadow: `inset 0 0 0 4px ${AM.card}, inset 0 0 0 5.4px ${AM.gold}, 0 3px 0 rgba(125,21,17,.08), ${AM_SHADOW}`,
}

// Torn-paper "slap" card used for story rows, family card and gift address.
export function amSlap(tone: "ivory" | "blush"): CSSProperties {
  return {
    position: "relative",
    boxSizing: "border-box",
    background:
      tone === "blush"
        ? "radial-gradient(120% 100% at 20% 10%, #FFF4EC 0 30%, #F6DCCB 100%)"
        : "radial-gradient(120% 100% at 20% 10%, #FFFBF2 0 30%, #F3E5C9 100%)",
    border: `1.8px solid ${AM.red}`,
    borderRadius: "4px 4px 24px 4px",
    boxShadow: AM_SHADOW,
  }
}

export const AM_FIELD: CSSProperties = {
  width: "100%",
  minHeight: 46,
  boxSizing: "border-box",
  border: `1.6px solid ${AM.fieldLine}`,
  borderRadius: 12,
  background: AM.field,
  padding: "12px 14px",
  fontFamily: AM_FONT.body,
  fontSize: 16,
  fontWeight: 500,
  color: AM.ink,
}

export function amPill(secondary = false): CSSProperties {
  return {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
    boxSizing: "border-box",
    minHeight: 46,
    padding: "12px 28px",
    border: `2px solid ${AM.red}`,
    borderRadius: 999,
    background: secondary ? AM.card : AM.red,
    color: secondary ? AM.redInk : "#FFF8EC",
    boxShadow: secondary
      ? `inset 0 0 0 2px ${AM.card}, inset 0 0 0 3.2px ${AM.goldSoft}, 0 3px 0 rgba(125,21,17,.18)`
      : `inset 0 0 0 2px ${AM.red}, inset 0 0 0 3.2px ${AM.goldSoft}, 0 3px 0 rgba(80,12,10,.28)`,
    fontFamily: AM_FONT.body,
    fontSize: 15,
    fontWeight: 800,
    letterSpacing: ".04em",
    textDecoration: "none",
    cursor: "pointer",
  }
}
