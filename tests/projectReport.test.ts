import test from "node:test"
import assert from "node:assert/strict"
import { applyReportDateFilter, formatReportDate, isValidDateInput, parseDateField, projectAmounts, summarizeProjects, wibDayEndExclusive, wibDayStart } from "../src/lib/projectReport.ts"

test("projectAmounts clamps paid and remaining", () => {
  assert.deepEqual(projectAmounts(1000, 400, "PARTIAL_DP"), { total: 1000, paid: 400, remaining: 600 })
  assert.deepEqual(projectAmounts(1000, 400, "FULLY_PAID"), { total: 1000, paid: 1000, remaining: 0 })
  assert.deepEqual(projectAmounts(1000, 1500, "PARTIAL_DP"), { total: 1000, paid: 1000, remaining: 0 })
  assert.deepEqual(projectAmounts(null, null, "UNPAID"), { total: 0, paid: 0, remaining: 0 })
})

test("summarizeProjects adds totals", () => {
  assert.deepEqual(
    summarizeProjects([
      { total_amount: 100, paid_amount: 40, remaining_amount: 60 },
      { total_amount: 50, paid_amount: 50, remaining_amount: 0 },
    ]),
    { count: 2, total: 150, paid: 90, remaining: 60 },
  )
})

test("formatReportDate handles date-only and timestamps in WIB", () => {
  assert.equal(formatReportDate("2027-06-12"), "12/06/2027")
  assert.equal(formatReportDate("2027-06-11T17:30:00.000Z"), "12/06/2027")
  assert.equal(formatReportDate(""), "")
})

test("date helpers", () => {
  assert.equal(parseDateField("wedding"), "wedding")
  assert.equal(parseDateField("project"), "project")
  assert.equal(parseDateField("other"), "project")
  assert.equal(isValidDateInput("2027-01-31"), true)
  assert.equal(isValidDateInput("31-01-2027"), false)
  assert.equal(wibDayStart("2027-06-12"), "2027-06-11T17:00:00.000Z")
  assert.equal(wibDayEndExclusive("2027-06-12"), "2027-06-12T17:00:00.000Z")
})

test("applyReportDateFilter uses the right column", () => {
  const calls: string[] = []
  const builder = {
    gte(column: string, value: string) { calls.push(`${column}>=${value}`); return builder },
    lte(column: string, value: string) { calls.push(`${column}<=${value}`); return builder },
    lt(column: string, value: string) { calls.push(`${column}<${value}`); return builder },
  }
  applyReportDateFilter(builder, { dateField: "wedding", from: "2027-01-01", to: "2027-12-31" })
  assert.deepEqual(calls, ["estimated_wedding_date>=2027-01-01", "estimated_wedding_date<=2027-12-31"])
})
