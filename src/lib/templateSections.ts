// Pure, client-safe helpers describing which template sections are used.
// Kept out of the components barrel so server-only libs can import it without
// pulling React template components into their graph.

// Templates whose design has no "Kalimat Pembuka" block (the opening card is
// fixed: "The Wedding Of" + couple name). The editor/ops hide that accordion
// and completeness never blocks publishing on it.
const TEMPLATES_WITHOUT_OPENING = new Set(["majestic", "nihara-mist", "dark-split-rail", "evermore", "piano-garden", "altar-garden", "lunar-blossom", "adat-jawa", "adat-jawa-2", "imagine", "still-ever", "teatro", "traditional-bugis-pinishi", "silver-gelatin", "film-roll", "swan-garden", "noir", "jazz-vintage", "ayyara", "romano", "florea"])

export function hidesOpeningSection(code: string | null | undefined): boolean {
  return !!code && TEMPLATES_WITHOUT_OPENING.has(code)
}

// Templates that print only the opening description: the greeting title
// (`opening_title`) is not rendered, so the editor offers the description
// alone and keeps it editable without a preset.
const TEMPLATES_WITHOUT_OPENING_TITLE = new Set(["embroidered-garden"])

export function hidesOpeningTitle(code: string | null | undefined): boolean {
  return !!code && TEMPLATES_WITHOUT_OPENING_TITLE.has(code)
}
