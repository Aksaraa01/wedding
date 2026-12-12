#!/usr/bin/env node
// Local end-to-end check for the organizer order flow.
//
// Requires the dev server + local Supabase:
//   npm run dev
//   eval "$(npx supabase status -o env)"
//   NEXT_PUBLIC_SUPABASE_URL="$API_URL" SUPABASE_SERVICE_ROLE_KEY="$SERVICE_ROLE_KEY" \
//     node scripts/order-flow-e2e.mjs
//
// Walks: website order -> duplicate submit -> claim (new PIN) -> portal home,
// existing-phone claim (existing PIN), organizer merge/split/rename -> partial
// confirm -> full confirm, and portal-authenticated ordering.
// Re-runnable: each run uses a fresh phone number and idempotency key.

import { createClient } from "@supabase/supabase-js"

const BASE = process.env.BASE_URL || "http://127.0.0.1:3000"
const url = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.API_URL
const key = process.env.SUPABASE_SERVICE_ROLE_KEY
if (!url || !key) {
  console.error("NEXT_PUBLIC_SUPABASE_URL (or API_URL) and SUPABASE_SERVICE_ROLE_KEY are required")
  process.exit(1)
}
const db = createClient(url, key)

let failures = 0
function ok(label, extra = "") {
  console.log(`✓ ${label}${extra ? ` — ${extra}` : ""}`)
}
function fail(label, detail) {
  failures += 1
  console.error(`✗ ${label}${detail ? ` — ${detail}` : ""}`)
}
function check(condition, label, detail = "") {
  if (condition) ok(label, detail)
  else fail(label, detail)
}

class Client {
  constructor(name) {
    this.name = name
    this.jar = new Map()
  }
  header() {
    return [...this.jar.entries()].map(([k, v]) => `${k}=${v}`).join("; ")
  }
  remember(res) {
    const cookies = res.headers.getSetCookie?.() || []
    for (const cookie of cookies) {
      const parts = cookie.split(";").map((part) => part.trim())
      const pair = parts[0]
      const index = pair.indexOf("=")
      if (index === -1) continue
      const name = pair.slice(0, index)
      const value = pair.slice(index + 1)
      const expired = parts.some((part) => /^max-age=0$/i.test(part)) || parts.some((part) => /^expires=thu, 01 jan 1970/i.test(part))
      if (!value || expired) this.jar.delete(name)
      else this.jar.set(name, value)
    }
  }
  async fetch(path, init = {}) {
    const headers = { ...(init.headers || {}) }
    const cookie = this.header()
    if (cookie) headers.cookie = cookie
    const res = await fetch(`${BASE}${path}`, { ...init, headers, redirect: "manual" })
    this.remember(res)
    return res
  }
  async json(path, init = {}) {
    const res = await this.fetch(path, init)
    const text = await res.text()
    let data = {}
    try {
      data = JSON.parse(text)
    } catch {
      data = { raw: text.slice(0, 200) }
    }
    return { res, data }
  }
}

function randomPhone() {
  return `+62818${Math.floor(10_000_000 + Math.random() * 89_999_999)}`
}

function orderNumber(id) {
  return `#${String(id).replace(/-/g, "").slice(0, 8).toUpperCase()}`
}

const SLUG = "ever-after"
const DATE = "2027-11-01"

const { data: org } = await db
  .from("organizations")
  .select("id, slug, name")
  .eq("slug", SLUG)
  .maybeSingle()
if (!org) throw new Error(`Seed missing: organizer ${SLUG} not found. Run scripts/seed-wo-demo.mjs`)

const { data: packages } = await db
  .from("wo_packages")
  .select("id, name, price, sort_order")
  .eq("organization_id", org.id)
  .eq("is_active", true)
  .order("sort_order", { ascending: true })
if (!packages || packages.length < 2) throw new Error("Seed missing: at least 2 packages required")

// 0. Dev server reachable.
try {
  const health = await fetch(`${BASE}/o/${SLUG}`, { redirect: "manual" })
  check(health.status === 200, "Dev server serves the organizer website", `HTTP ${health.status}`)
} catch (e) {
  console.error(`Cannot reach ${BASE}. Start npm run dev first.`, e)
  process.exit(1)
}

// 1. Website order (new phone), same date, two packages -> two drafts.
const buyer = new Client("website-buyer")
const phone = randomPhone()
const idem = `e2e-${Date.now()}-${Math.random().toString(36).slice(2)}`
const createBody = {
  org_slug: SLUG,
  source: "website",
  event_mode: "same_date",
  items: [
    { wo_package_id: packages[0].id, qty: 1, event_date: DATE },
    { wo_package_id: packages[1].id, qty: 1, event_date: DATE },
  ],
  events: [{ event_date: DATE, bride_name: "Uji", groom_name: "Coba", guest_count: 220, venue: "Jakarta" }],
  contact: { name: "Uji & Coba", phone, notes: "Order dari e2e." },
  idempotency_key: idem,
}

const created = await buyer.json("/api/orders", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(createBody),
})
check(created.res.status === 200, "Website order created", `HTTP ${created.res.status}`)
check(Boolean(created.data.claim_url), "Claim URL returned", created.data.claim_url)
check(created.data.order?.status === "unclaimed", "New order starts unclaimed", created.data.order?.status)
const orderId = created.data.order?.id
const claimPath = created.data.claim_url || ""
const expectedTotal = Number(packages[0].price) + Number(packages[1].price)
check(Number(created.data.order?.total) === expectedTotal, "Order total snapshotted from packages", String(created.data.order?.total))
check(buyer.jar.has("order_claim") && buyer.jar.has("order_claim_hint"), "order_claim + hint cookies set")

// 2. Duplicate submit reuses the order and does not mint a new token.
const duplicate = await buyer.json("/api/orders", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(createBody),
})
check(duplicate.res.status === 200 && duplicate.data.duplicate === true, "Duplicate submit reuses the order")
check(duplicate.data.order?.id === orderId, "Same order id on duplicate submit")

// 3. Organizer cannot see the unclaimed order yet.
const organizer = new Client("organizer")
const login = await organizer.json("/api/organizer/login", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ email: "owner@everafter.test", password: "demo12345" }),
})
check(login.res.status === 200, "Organizer login", `HTTP ${login.res.status}`)
const hiddenList = await organizer.json("/api/organizer/orders")
check(
  !(hiddenList.data.orders || []).some((order) => order.id === orderId),
  "Unclaimed order hidden from organizer",
)

// 4. Claim page info says "new" and rejects mismatched confirmation.
const claimInfo = await buyer.json(claimPath.replace("/claim/order/", "/api/claim/order/"))
check(claimInfo.res.status === 200 && claimInfo.data.mode === "new", "Claim info mode=new for a new phone", claimInfo.data.mode)
const token = claimPath.split("/").pop()
const wrongConfirm = await buyer.json(`/api/claim/order/${token}`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ pin: "246810", confirm: "111111" }),
})
check(wrongConfirm.res.status === 400, "Claim rejects mismatched PIN confirmation", `HTTP ${wrongConfirm.res.status}`)

const claimed = await buyer.json(`/api/claim/order/${token}`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ pin: "246810", confirm: "246810" }),
})
check(claimed.res.status === 200, "Claim succeeds with a new PIN", `HTTP ${claimed.res.status}`)
check(claimed.data.redirect === `/portal/${SLUG}`, "Claim redirects to the portal home", claimed.data.redirect)
check(buyer.jar.has("aksaraa_session"), "Couple session cookie issued")
check(!buyer.jar.has("order_claim"), "order_claim cookie cleared after claim")

const claimedAgain = await buyer.fetch(`/api/claim/order/${token}`)
check(claimedAgain.status === 409, "Second claim is rejected (idempotent)", `HTTP ${claimedAgain.status}`)

// 5. Portal home + order detail are dynamic and list the order.
const home = await buyer.fetch(`/portal/${SLUG}`)
const homeHtml = await home.text()
check(home.status === 200, "Portal home renders", `HTTP ${home.status}`)
check(String(home.headers.get("cache-control") || "").includes("no-store"), "Portal home is not cached", home.headers.get("cache-control") || "")
check(homeHtml.includes(orderNumber(orderId)), "Portal home lists the order number")

const orderPage = await buyer.fetch(`/portal/${SLUG}/orders/${orderId}`)
const orderHtml = await orderPage.text()
check(orderPage.status === 200, "Portal order detail renders", `HTTP ${orderPage.status}`)
check(String(orderPage.headers.get("cache-control") || "").includes("no-store"), "Order detail is not cached")
check(orderHtml.includes("Menunggu konfirmasi"), "Order detail shows pending status")

// 6. Existing-phone claim: mode=pin, wrong PIN rejected, existing PIN accepted.
const returning = new Client("existing-client")
const existingOrder = await returning.json("/api/orders", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    org_slug: SLUG,
    source: "website",
    event_mode: "same_date",
    items: [{ wo_package_id: packages[0].id, qty: 1, event_date: DATE }],
    events: [{ event_date: DATE, bride_name: "Alya", groom_name: "Dimas", guest_count: 300, venue: "Jakarta" }],
    contact: { name: "Alya & Dimas", phone: "+628111111111", notes: "" },
    idempotency_key: `${idem}-existing`,
  }),
})
check(existingOrder.res.status === 200 && Boolean(existingOrder.data.claim_url), "Existing-phone order created")
const existingToken = String(existingOrder.data.claim_url || "").split("/").pop()
const existingInfo = await returning.json(`/api/claim/order/${existingToken}`)
check(existingInfo.data.mode === "pin", "Claim info mode=pin for a registered phone", existingInfo.data.mode)
const badPin = await returning.json(`/api/claim/order/${existingToken}`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ pin: "000000" }),
})
check(badPin.res.status === 401, "Wrong existing PIN rejected", `HTTP ${badPin.res.status}`)
const goodPin = await returning.json(`/api/claim/order/${existingToken}`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ pin: "123456" }),
})
check(goodPin.res.status === 200, "Existing PIN claims the order", `HTTP ${goodPin.res.status}`)

// 7. Organizer sees the claimed order, edits payment, merges/splits drafts.
const detailRes = await organizer.json(`/api/organizer/orders/${orderId}`)
check(detailRes.res.status === 200, "Organizer order detail loads", `HTTP ${detailRes.res.status}`)
let drafts = detailRes.data.drafts || []
check(drafts.length === 2, "Two drafts generated (one per package)", `got ${drafts.length}`)
check(
  drafts.every((draft) => draft.event_date === DATE),
  "Drafts carry the submitted date",
)

const total = Number(detailRes.data.order.total)
const payment = await organizer.json(`/api/organizer/orders/${orderId}`, {
  method: "PATCH",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ payment_status: "PARTIAL_DP", dp_amount: Math.floor(total / 2), payment_method: "transfer", payment_note: "DP 50%" }),
})
check(payment.res.status === 200, "Organizer records a DP", `HTTP ${payment.res.status}`)

const first = drafts[0]
const second = drafts[1]
const merged = await organizer.json(`/api/organizer/orders/${orderId}/drafts`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ action: "merge", target_id: first.id, source_ids: [second.id] }),
})
check(merged.res.status === 200, "Merge drafts on the same date", `HTTP ${merged.res.status}`)
let afterMerge = (await organizer.json(`/api/organizer/orders/${orderId}`)).data
check((afterMerge.drafts || []).length === 1, "Merge leaves one draft", `got ${afterMerge.drafts?.length}`)
const mergedDraft = afterMerge.drafts[0]
const mergedItems = (afterMerge.items || []).filter((item) => item.draft_project_id === mergedDraft.id)
check(mergedItems.length === 2, "Merged draft holds both items", `got ${mergedItems.length}`)

const split = await organizer.json(`/api/organizer/orders/${orderId}/drafts`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ action: "split", draft_id: mergedDraft.id, item_ids: [mergedItems[0].id] }),
})
check(split.res.status === 200, "Split one item into a new draft", `HTTP ${split.res.status}`)
let afterSplit = (await organizer.json(`/api/organizer/orders/${orderId}`)).data
check((afterSplit.drafts || []).length === 2, "Split restores two drafts", `got ${afterSplit.drafts?.length}`)

const renameTarget = afterSplit.drafts[0]
const renamed = await organizer.json(`/api/organizer/orders/${orderId}/drafts/${renameTarget.id}`, {
  method: "PATCH",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ name: "Uji rename draf" }),
})
check(renamed.res.status === 200, "Draft rename accepted", `HTTP ${renamed.res.status}`)

// 8. Partial confirm, then confirm the rest.
const partial = await organizer.json(`/api/organizer/orders/${orderId}/confirm`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ draft_ids: [afterSplit.drafts[0].id] }),
})
check(partial.res.status === 200, "Partial confirmation succeeds", `HTTP ${partial.res.status}`)
check(partial.data.order_status === "partially_confirmed", "Order becomes partially_confirmed", partial.data.order_status)
check((partial.data.profiles || []).length === 1, "One project created on partial confirm")

const full = await organizer.json(`/api/organizer/orders/${orderId}/confirm`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({}),
})
check(full.res.status === 200, "Remaining draft confirmed", `HTTP ${full.res.status}`)
check(full.data.order_status === "confirmed", "Order becomes confirmed", full.data.order_status)

const finalDetail = (await organizer.json(`/api/organizer/orders/${orderId}`)).data
check((finalDetail.profiles || []).length === 2, "Two projects exist for the order", `got ${finalDetail.profiles?.length}`)
check(
  (finalDetail.items || []).every((item) => item.status === "confirmed" && item.wedding_profile_id),
  "Items linked to projects",
)

// Allocation: each project records its proportional DP.
const { data: packageRows } = await db
  .from("profile_packages")
  .select("profile_id, package_name, price, is_primary")
  .in("profile_id", (finalDetail.profiles || []).map((profile) => profile.id))
check(
  (packageRows || []).length === (finalDetail.profiles || []).length,
  "One package row per confirmed project",
  `rows ${packageRows?.length}`,
)
check(
  (finalDetail.profiles || []).every((profile) => profile.payment_status === "UNPAID"),
  "Aksaraa product stays UNPAID while the client DP lives on the order",
  (finalDetail.profiles || []).map((p) => p.payment_status).join(","),
)
check(
  (finalDetail.profiles || []).every((profile) => profile.package_type),
  "Each project carries its own Aksaraa product",
  (finalDetail.profiles || []).map((p) => p.package_type).join(","),
)

// 9. Client sees confirmed projects on the order page.
const clientOrder = await buyer.fetch(`/portal/${SLUG}/orders/${orderId}`)
const clientOrderHtml = await clientOrder.text()
check(clientOrder.status === 200, "Client order detail still renders", `HTTP ${clientOrder.status}`)
check(clientOrderHtml.includes("Proyek dari pesanan ini"), "Client order detail shows the project section")
check(
  (finalDetail.profiles || []).every((profile) => clientOrderHtml.includes(`/portal/${SLUG}/${profile.id}`)),
  "Client order detail links every confirmed project",
)
for (const profile of finalDetail.profiles || []) {
  const page = await buyer.fetch(`/portal/${SLUG}/${profile.id}`)
  check(page.status === 200, `Client project page renders (${profile.slug})`, `HTTP ${page.status}`)
}

// 10. Portal-authenticated order skips the claim step.
const portalOrder = await buyer.json("/api/orders", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    org_slug: SLUG,
    source: "portal",
    event_mode: "same_date",
    items: [{ wo_package_id: packages[2]?.id || packages[0].id, qty: 1, event_date: "2027-12-12" }],
    events: [{ event_date: "2027-12-12", bride_name: "Uji", groom_name: "Coba", guest_count: 150, venue: "Bandung" }],
    contact: { name: "Uji & Coba", phone, notes: "Pesan lewat portal." },
    idempotency_key: `${idem}-portal`,
  }),
})
check(portalOrder.res.status === 200, "Portal order created", `HTTP ${portalOrder.res.status}`)
check(portalOrder.data.order?.status === "pending", "Portal order starts pending (no claim)", portalOrder.data.order?.status)
check(!portalOrder.data.claim_url && Boolean(portalOrder.data.redirect), "Portal order redirects to its order page", portalOrder.data.redirect)
const portalOrderId = portalOrder.data.order?.id
const visibleToOrg = await organizer.json("/api/organizer/orders")
check((visibleToOrg.data.orders || []).some((order) => order.id === portalOrderId), "Portal order visible to organizer immediately")

console.log("")
if (failures > 0) {
  console.error(`${failures} check(s) failed.`)
  process.exit(1)
}
console.log("All order-flow checks passed.")
console.log(`  order A  ${orderId} (claimed, confirmed)`)
console.log(`  order B  ${existingOrder.data.order?.id} (existing PIN)`)
console.log(`  order C  ${portalOrderId} (portal)`)
console.log("Re-run scripts/seed-wo-demo.mjs to reset the demo data.")
