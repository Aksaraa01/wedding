import { filmRollCountdownTarget } from "../src/components/templates/film-roll/countdown.ts"

const results = []
const check = (name, cond, extra = "") => {
  results.push(`${cond ? "PASS" : "FAIL"}  ${name}${extra ? " — " + extra : ""}`)
}
const iso = (d) => d?.toISOString()

// Fixed "now": 15 Dec 2026 10:40 WIB.
const NOW = Date.parse("2026-12-15T10:40:00+07:00")

// Sri & Abed (prod): estimated and both sessions on 2026-12-19; first session 09.00 Wib.
const sriAbed = filmRollCountdownTarget(
  [
    { name: "Pemberkatan", date: "2026-12-19", time: "09.00 Wib" },
    { name: "Acara Adat", date: "2026-12-19", time: "11.30 Wib" },
  ],
  "2026-12-19",
  NOW
)
check("Sri & Abed target is 19 Dec 09:00 WIB", iso(sriAbed) === "2026-12-19T02:00:00.000Z", iso(sriAbed))

const diffMs = sriAbed.getTime() - NOW
const units = [
  Math.floor(diffMs / 86400000),
  Math.floor((diffMs % 86400000) / 3600000),
  Math.floor((diffMs % 3600000) / 60000),
]
check("Sri & Abed countdown reads 3d 22h 20m at check time", units.join("/") === "3/22/20", units.join("/"))

// Estimated date disagrees with sessions: first upcoming session wins.
const estMismatch = filmRollCountdownTarget([{ date: "2027-08-08", time: "08:00" }], "2026-12-15", NOW)
check("session beats a different estimated date (midnight WIB default)", iso(estMismatch) === "2027-08-08T01:00:00.000Z", iso(estMismatch))

// Range text: start only.
const range = filmRollCountdownTarget([{ date: "2026-12-19", time: "08:00 – 10:00 WIB" }], null, NOW)
check("range uses start time", iso(range) === "2026-12-19T01:00:00.000Z", iso(range))

// Unreadable time: no invented hour, date at midnight WIB.
const unreadable = filmRollCountdownTarget([{ date: "2026-12-19", time: "Ba'da Dzuhur" }], "2026-12-19", NOW)
check("unreadable time falls back to midnight WIB", iso(unreadable) === "2026-12-18T17:00:00.000Z", iso(unreadable))

// No sessions: estimated date at midnight WIB.
const noSession = filmRollCountdownTarget([], "2026-12-19", NOW)
check("no session falls back to estimated midnight WIB", iso(noSession) === "2026-12-18T17:00:00.000Z", iso(noSession))

// No sessions and no estimated date.
check("no dates returns null", filmRollCountdownTarget([], "", NOW) === null)

// First session already passed today, second later today: countdown goes to the later one.
const laterToday = filmRollCountdownTarget(
  [
    { date: "2026-12-15", time: "08:00" },
    { date: "2026-12-15", time: "19:00" },
  ],
  "2026-12-15",
  NOW
)
check("passed first session rolls to next upcoming session", iso(laterToday) === "2026-12-15T12:00:00.000Z", iso(laterToday))

// All past: first session returned (Clock clamps to zero).
const allPast = filmRollCountdownTarget([{ date: "2026-12-01", time: "09:00" }], "2026-12-01", NOW)
check("all past returns first session", iso(allPast) === "2026-12-01T02:00:00.000Z", iso(allPast))

// Explicit zones.
const wita = filmRollCountdownTarget([{ date: "2026-12-19", time: "09.00 WITA" }], null, NOW)
check("WITA offset honoured", iso(wita) === "2026-12-19T01:00:00.000Z", iso(wita))
const ampm = filmRollCountdownTarget([{ date: "2026-12-19", time: "7.00 pm" }], null, NOW)
check("pm conversion honoured", iso(ampm) === "2026-12-19T12:00:00.000Z", iso(ampm))

// Invalid calendar date is skipped, estimated wins.
const invalid = filmRollCountdownTarget([{ date: "2026-02-31", time: "09:00" }], "2026-12-19", NOW)
check("invalid session date skipped", iso(invalid) === "2026-12-18T17:00:00.000Z", iso(invalid))

console.log(results.join("\n"))
if (results.some((r) => r.startsWith("FAIL"))) process.exit(1)
console.log(`\n${results.length} checks passed`)
