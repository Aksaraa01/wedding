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

function withSecurityHeaders(res: NextResponse) {
  res.headers.set("x-frame-options", "SAMEORIGIN")
  res.headers.set("x-content-type-options", "nosniff")
  res.headers.set("referrer-policy", "strict-origin-when-cross-origin")
  res.headers.set("permissions-policy", "camera=(self), microphone=(self), geolocation=(self)")
  return res
}

export function proxy(req: NextRequest) {
  const hostname = req.nextUrl.hostname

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

    // Canonicalize links that still carry the old platform paths.
    let canonical: string | null = null
    if (path === `/o/${organizerSlug}`) canonical = "/"
    else if (path === `/portal/${organizerSlug}`) canonical = "/portal"
    else if (path.startsWith(`/portal/${organizerSlug}/`)) {
      canonical = `/portal${path.slice(`/portal/${organizerSlug}`.length)}`
    } else if (path === "/organizer/app") canonical = "/app"
    else if (path.startsWith("/organizer/app/")) canonical = `/app${path.slice("/organizer/app".length)}`
    else if (path === "/organizer/login") canonical = "/app/login"

    if (canonical) {
      const host = req.headers.get("host") || req.nextUrl.host
      const proto = req.headers.get("x-forwarded-proto") || "http"
      const target = new URL(canonical, `${proto}://${host}`)
      target.search = req.nextUrl.search
      return withOrganizerCookie(withSecurityHeaders(NextResponse.redirect(target, 308)), organizerSlug)
    }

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
    } else if (url.pathname.startsWith("/qr/") || url.pathname.startsWith("/welcome/") || url.pathname.startsWith("/scanner/") || url.pathname.startsWith("/led/") || url.pathname.startsWith("/q/")) {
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
    } else if (url.pathname.startsWith("/qr/") || url.pathname.startsWith("/welcome/") || url.pathname.startsWith("/scanner/") || url.pathname.startsWith("/led/") || url.pathname.startsWith("/q/")) {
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
