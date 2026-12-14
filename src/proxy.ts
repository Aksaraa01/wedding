import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"
import { organizerSlugFromHost } from "@/lib/woHosts"

function withOrganizerCookie(res: NextResponse, slug: string) {
  res.cookies.set("wo_host", slug, {
    path: "/",
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
  })
  return res
}

// Paths that are served by the origin itself rather than belonging to an
// invitation. On the VPS Caddy answers `/fonts`, `/images` and `/templates`
// with a 302 to cdn.aksaraa.com before Next is reached; a standby origin has
// no Caddy, so it must serve them from its own image and never fold them into
// `/w/{slug}`. The rest were already listed here before the standby existed.
const PASSTHROUGH_PREFIXES = [
  "/qr/",
  "/welcome/",
  "/scanner/",
  "/led/",
  "/q/",
  "/fonts/",
  "/images/",
  "/media/",
  "/defaults/",
  "/templates/",
  "/favicon",
  "/icon",
  "/manifest",
] as const

function isPassthroughPath(pathname: string) {
  return PASSTHROUGH_PREFIXES.some((prefix) => pathname.startsWith(prefix))
}

function withSecurityHeaders(res: NextResponse) {
  res.headers.set("x-frame-options", "SAMEORIGIN")
  res.headers.set("x-content-type-options", "nosniff")
  res.headers.set("referrer-policy", "strict-origin-when-cross-origin")
  res.headers.set("permissions-policy", "camera=(self), microphone=(self), geolocation=(self)")
  return res
}

// Request host, for the standby origin that runs WITHOUT Caddy in front.
//
// On the VPS `req.nextUrl.hostname` is the server's bind address (HOSTNAME),
// not the `Host` header — it never mattered there because Caddy rewrote
// `{slug}.wedding.aksaraa.com` to `/w/{slug}` (and /scanner, /led, catchall)
// before Next saw the request. A standby origin deployed straight to Fly.io
// has no such rewrite, so the couple-subdomain match below must read the
// header. Gated by STANDBY_HOST_ROUTING so the VPS keeps byte-identical
// behaviour; unset it and this file behaves exactly as before.
function requestHostname(req: NextRequest): string {
  const raw = req.headers.get("host") || req.headers.get("x-forwarded-host") || ""
  const first = raw.split(",")[0].trim().toLowerCase()
  if (!first) return req.nextUrl.hostname
  if (first.startsWith("[")) {
    const end = first.indexOf("]")
    return end > 0 ? first.slice(1, end) : first
  }
  return first.split(":")[0]
}

function currentHostname(req: NextRequest): string {
  return process.env.STANDBY_HOST_ROUTING === "1" ? requestHostname(req) : req.nextUrl.hostname
}

export function proxy(req: NextRequest) {
  const hostname = currentHostname(req)

  // Organizer tenant host, e.g. ever-after.aksaraa.com (locally
  // ever-after.localhost). Clean paths: / website, /portal, /app back office.
  const hostHeader = req.headers.get("host") || hostname
  let organizerSlug = organizerSlugFromHost(hostHeader)
  if (!organizerSlug) {
    // /portal and /app are organizer-only paths, so any {slug}.aksaraa.com host
    // that asks for them is a tenant even when it is not in WO_HOST_SLUGS.
    const label = hostHeader.split(":")[0].toLowerCase().match(/^([a-z0-9-]+)\.aksaraa\.com$/)
    const reserved = new Set(["www", "app", "api", "cdn", "wp", "wedding", "education", "ceriavite"])
    const path = new URL(req.url).pathname
    if (label && !reserved.has(label[1]) && (path === "/portal" || path.startsWith("/portal/") || path === "/app" || path.startsWith("/app/"))) {
      organizerSlug = label[1]
    }
  }
  if (organizerSlug) {
    const url = new URL(req.url)
    const path = url.pathname

    // No canonical redirects here: the rewrites below run through the
    // middleware a second time, so redirecting the rewritten path to the clean
    // one would loop. Both the clean and old path forms render fine.

    if (path === "/" || path === "") {
      url.pathname = `/o/${organizerSlug}`
    } else if (path === "/portal" || path === "/portal/") {
      url.pathname = `/portal/${organizerSlug}`
    } else if (/^\/portal\/[0-9a-f-]{36}\/?$/i.test(path)) {
      url.pathname = `/portal/${organizerSlug}${path.replace(/\/$/, "").slice("/portal".length)}`
    } else if (path === "/app" || path === "/app/" || path === "/app/login") {
      url.pathname = path === "/app/login" ? "/organizer/login" : "/organizer/app"
    } else if (path.startsWith("/app/")) {
      url.pathname = `/organizer${path}`
    }
    if (url.pathname !== path) {
      url.search = req.nextUrl.search
      // Never rewrite to the URL Next rebuilt from the socket. In the
      // standalone runtime it can come out as https://localhost:3002, which
      // Caddy's plain-HTTP upstream answers with EPROTO. Use the real host.
      const host = req.headers.get("host") || hostname
      const proto = req.headers.get("x-forwarded-proto") || "http"
      const target = new URL(url.pathname + url.search, `${proto}://${host}`)
      return withOrganizerCookie(withSecurityHeaders(NextResponse.rewrite(target)), organizerSlug)
    }
    return withOrganizerCookie(withSecurityHeaders(NextResponse.next()), organizerSlug)
  }

  if (hostname === "wedding.aksaraa.com") {
    return withSecurityHeaders(NextResponse.next())
  }

  // Ceriavite (kids) marketing host. Production Caddy rewrites `/` to /ceriavite
  // before Next sees the request; this branch keeps `next dev` behaving the same
  // and stops the apex wildcard below from treating "ceriavite" as a couple slug.
  if (hostname === "ceriavite.aksaraa.com" || hostname.startsWith("ceriavite.")) {
    const url = new URL(req.url)
    if (url.pathname === "/") url.pathname = "/ceriavite"
    return withSecurityHeaders(NextResponse.rewrite(url))
  }

  // Apex homepage is the design catalogue (both products in one list). The
  // rewrite lives in the Caddy apex block: `req.nextUrl.hostname` is the
  // server's bind host in the standalone runtime, not the request `Host`
  // header, so a host branch here would fire on every host and 500 `/`.

  const weddingMatch = hostname.match(/^(.+?)\.wedding\.aksaraa\.com$/)
  if (weddingMatch) {
    const slug = weddingMatch[1]
    if (slug === "www") return withSecurityHeaders(NextResponse.next())

    const url = new URL(req.url)

    if (url.pathname === "/scanner") {
      url.pathname = `/scanner/${slug}`
    } else if (url.pathname === "/led" || url.pathname === "/led/") {
      url.pathname = `/led/${slug}`
    } else if (isPassthroughPath(url.pathname)) {
      return withSecurityHeaders(NextResponse.next())
    } else {
      url.pathname = `/w/${slug}${url.pathname === "/" ? "/" : url.pathname}`
    }

    url.search = req.nextUrl.search
    return withSecurityHeaders(NextResponse.rewrite(url))
  }

  const appDomains = ["aksaraa.com", "aksaraa.app", "localhost", "127.0.0.1"]
  const isAppDomain = appDomains.some(d => hostname === d || hostname.endsWith(`.${d}`))
  if (!isAppDomain) return withSecurityHeaders(NextResponse.next())

  const match = hostname.match(/^(.+?)\.(aksaraa\.com|aksaraa\.app|localhost)$/)
  if (match) {
    const slug = match[1]
    if (slug === "www") return withSecurityHeaders(NextResponse.next())

    const url = new URL(req.url)

    if (url.pathname === "/scanner") {
      url.pathname = `/scanner/${slug}`
    } else if (url.pathname === "/led" || url.pathname === "/led/") {
      url.pathname = `/led/${slug}`
    } else if (isPassthroughPath(url.pathname)) {
      return withSecurityHeaders(NextResponse.next())
    } else {
      url.pathname = `/w/${slug}${url.pathname === "/" ? "/" : url.pathname}`
    }

    url.search = req.nextUrl.search
    return withSecurityHeaders(NextResponse.rewrite(url))
  }

  return withSecurityHeaders(NextResponse.next())
}

export const config = {
  matcher: ["/((?!api|_next|_static|_vercel|favicon|icon|w/|dashboard|qr|q|welcome).*)"],
}
