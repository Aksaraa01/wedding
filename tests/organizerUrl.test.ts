import test from "node:test"
import assert from "node:assert/strict"
import { organizerUrlsFor } from "../src/lib/organizerUrl.ts"

const prod = organizerUrlsFor("https://wedding.aksaraa.com")
const staging = organizerUrlsFor("https://wedding-stg.aksaraa.com")

test("production uses the tenant subdomain", () => {
  assert.equal(prod.siteHref("conrad-7-project"), "https://conrad-7-project.aksaraa.com")
  assert.equal(prod.siteLabel("conrad-7-project"), "conrad-7-project.aksaraa.com")
  assert.equal(prod.portalHref("conrad-7-project", "abc"), "https://conrad-7-project.aksaraa.com/portal/abc")
})

test("staging keeps the path forms", () => {
  assert.equal(staging.siteHref("x"), "/o/x")
  assert.equal(staging.siteAbsolute("x"), "https://wedding-stg.aksaraa.com/o/x")
  assert.equal(staging.portalHref("x", "abc"), "/portal/x/abc")
  assert.equal(staging.portalAbsolute("x", "abc"), "https://wedding-stg.aksaraa.com/portal/x/abc")
})
