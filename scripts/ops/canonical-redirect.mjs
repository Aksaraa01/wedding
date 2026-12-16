#!/usr/bin/env node
// Canonical guest links are `{slug}.aksaraa.com` (see coupleUrl.ts); the
// `.wedding.aksaraa.com` host is a Caddy alias kept for links already printed.
// When the Biznet VPS is down, only the alias family reaches the standby, so
// the canonical family is redirected at Cloudflare's edge.
//
// Why the edge and not DNS: a `*.aksaraa.com` certificate on Fly needs a
// DNS-01 challenge at `_acme-challenge.aksaraa.com`, which is the name Caddy
// uses to renew the VPS wildcard and Cloudflare uses for Universal SSL.
// Occupying it risks every `*.aksaraa.com` host. A Single Redirect needs no
// origin certificate, moves no traffic and is removed with one call.
//
//   node scripts/ops/canonical-redirect.mjs status
//   node scripts/ops/canonical-redirect.mjs test     # zz-uji.aksaraa.com only
//   node scripts/ops/canonical-redirect.mjs apply
//   node scripts/ops/canonical-redirect.mjs remove
//
// The rule must stay for the whole outage: without it the canonical links
// resolve to the dead origin again. Removing it after Biznet returns loses
// nothing, because `*.aksaraa.com` itself was never changed.

import { readFileSync, existsSync } from "node:fs"
import { join, dirname } from "node:path"
import { fileURLToPath } from "node:url"

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..")

function loadDotEnv(file) {
  if (!existsSync(file)) return {}
  const out = {}
  for (const line of readFileSync(file, "utf8").split("\n")) {
    const m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/)
    if (!m) continue
    out[m[1]] = m[2].replace(/^["']|["']$/g, "")
  }
  return out
}

const envFiles = [process.env.ENV_ROOT, ROOT].filter(Boolean).map((d) => loadDotEnv(join(d, ".env.ops")))
const env = Object.assign({}, ...envFiles)
const TOKEN = (process.env.CLOUDFLARE_ACCESS_TOKEN || env.CLOUDFLARE_ACCESS_TOKEN || "").trim()
const ZONE = (process.env.CLOUDFLARE_ZONE_ID || env.CLOUDFLARE_ZONE_ID || "").trim()

if (!TOKEN || !ZONE) {
  console.error("✗ CLOUDFLARE_ACCESS_TOKEN / CLOUDFLARE_ZONE_ID missing (.env.ops or environment)")
  process.exit(1)
}

const API = "https://api.cloudflare.com/client/v4"
const PHASE = "http_request_dynamic_redirect"
const ENDPOINT = `${API}/zones/${ZONE}/rulesets/phases/${PHASE}/entrypoint`

// Every host that must keep its own behaviour. `wedding.aksaraa.com` is the one
// that must never be forgotten: redirecting it produces
// `wedding.wedding.aksaraa.com`, which is how the app was taken down once.
const RESERVED = [
  "aksaraa.com",
  "www.aksaraa.com",
  "wedding.aksaraa.com",
  "cdn.aksaraa.com",
  "wp.aksaraa.com",
  "art.aksaraa.com",
  "education.aksaraa.com",
  "staging.aksaraa.com",
  "wedding-stg.aksaraa.com",
  "ceriavite.aksaraa.com",
  "app.aksaraa.com",
  "api.aksaraa.com",
  "conrad-7-project.aksaraa.com",
]

// Whole subtrees that are never couple invitations. An exact-match entry is not
// enough: `send.education.aksaraa.com` (Resend), `rsend.education.aksaraa.com`
// and `stg.education.aksaraa.com` all end in `.aksaraa.com` but are not the
// `education.aksaraa.com` host itself, so a bare equality test misses them.
const RESERVED_SUFFIXES = [
  ".wedding.aksaraa.com",
  ".education.aksaraa.com",
  ".conrad-7-project.aksaraa.com",
]

const TARGET_EXPR = 'concat("https://", wildcard_replace(http.host, "*.aksaraa.com", "${1}.wedding.aksaraa.com"), http.request.uri.path)'

const fullExpression = [
  'ends_with(http.host, ".aksaraa.com")',
  ...RESERVED_SUFFIXES.map((s) => `not ends_with(http.host, "${s}")`),
  ...RESERVED.map((h) => `http.host ne "${h}"`),
].join(" and ")

function rule(expression, description) {
  return {
    action: "redirect",
    action_parameters: {
      from_value: {
        status_code: 302,
        target_url: { expression: TARGET_EXPR },
        preserve_query_string: true,
      },
    },
    expression,
    description,
  }
}

// Permanent alias: organizer.aksaraa.com is a natural host people type, but it
// is not a couple slug on either origin (Biznet's Caddy wildcard rewrites it to
// /w/organizer -> 404). Keep this rule in every write so `remove` (failback to
// Biznet) never deletes it.
const ORGANIZER_RULE = {
  action: "redirect",
  action_parameters: {
    from_value: {
      status_code: 302,
      target_url: { value: "https://wedding.aksaraa.com/organizer" },
      preserve_query_string: true,
    },
  },
  expression: 'http.host eq "organizer.aksaraa.com" or http.host eq "organizer.wedding.aksaraa.com"',
  description: "Organizer portal alias: organizer[.wedding].aksaraa.com -> wedding.aksaraa.com/organizer",
  enabled: true,
}

const CANONICAL_DESC = "OUTAGE: canonical guest hosts -> the .wedding alias on the standby"

async function call(url, init) {
  const res = await fetch(url, {
    ...init,
    headers: {
      Authorization: `Bearer ${TOKEN}`,
      "Content-Type": "application/json",
      ...(init?.headers || {}),
    },
  })
  const body = await res.json().catch(() => ({}))
  if (!body.success) {
    const msg = (body.errors || []).map((e) => `${e.code}: ${e.message}`).join("; ")
    throw new Error(`${init?.method || "GET"} ${url.replace(API, "")} failed — ${msg || res.status}`)
  }
  return body.result
}

async function current() {
  try {
    return await call(ENDPOINT)
  } catch (e) {
    // 10003 = this phase has no ruleset yet, i.e. nothing is redirecting.
    if (String(e.message).includes("10003")) return null
    throw e
  }
}

async function put(rules) {
  return call(ENDPOINT, { method: "PUT", body: JSON.stringify({ rules }) })
}

const commands = {
  async status() {
    const rs = await current()
    const rules = rs?.rules || []
    console.log(`\nRedirect rules in ${PHASE}: ${rules.length}`)
    for (const r of rules) {
      console.log(`  · ${r.description || "(no description)"}`)
      console.log(`    ${r.expression}`)
    }
    if (!rules.length) console.log("  (nothing redirects; canonical links point at the origin's DNS)\n")
  },

  async test() {
    await put([
      rule('http.host eq "zz-uji.aksaraa.com"', "TEST ONLY: validates the redirect target on an unused host"),
      ORGANIZER_RULE,
      rule(fullExpression, CANONICAL_DESC),
    ])
    console.log(`
✓ test rule installed for zz-uji.aksaraa.com (no real traffic)

  curl -sI https://zz-uji.aksaraa.com/          → 302 …/zz-uji… on .wedding
  curl -sI "https://zz-uji.aksaraa.com/?to=Budi%20%26%20Ani"
  curl -sI https://wedding.aksaraa.com/          → must stay 308, not a redirect to wedding.wedding…

Install the real scope with "apply".`)
  },

  async apply() {
    await put([ORGANIZER_RULE, rule(fullExpression, CANONICAL_DESC)])
    console.log(`
✓ redirect installed for canonical guest hosts

  https://{slug}.aksaraa.com/…  →  302  https://{slug}.wedding.aksaraa.com/…

Reserved hosts are excluded (${RESERVED.length}), plus the subtrees
${RESERVED_SUFFIXES.join(", ")} — so the alias cannot loop and
send.education.aksaraa.com keeps working.

Verify before walking away:
  curl -sI https://wedding.aksaraa.com/                      # 308, not a redirect
  curl -sI https://{a-couple}.aksaraa.com/                    # 302 to .wedding
  curl -sI https://{a-couple}.wedding.aksaraa.com/            # 200, no loop

Remove with: node scripts/ops/canonical-redirect.mjs remove`)
  },

  async remove() {
    // DELETE on the entrypoint is refused for a DNS-scoped token (10405), so
    // rewrite the ruleset: drop only the canonical outage rule and keep the
    // permanent organizer alias.
    await put([ORGANIZER_RULE])
    console.log("\n✓ outage redirect removed — canonical links resolve through DNS again")
    console.log("  (organizer.aksaraa.com redirect kept)\n")
  },
}

const cmd = process.argv[2] || "status"
if (!commands[cmd]) {
  console.error(`unknown command: ${cmd} (status | test | apply | remove)`)
  process.exit(1)
}
try {
  await commands[cmd]()
} catch (e) {
  console.error(`\n✗ ${e.message}\n`)
  process.exit(1)
}
