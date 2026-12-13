import { NextResponse } from "next/server"
import { headers, cookies } from "next/headers"
import { supabaseAdmin } from "@/lib/supabase"

export const dynamic = "force-dynamic"

/** Per-tenant PWA manifest so the client portal installs with the organizer brand. */
export async function GET(req: Request) {
  const host = (await headers()).get("host") || ""
  const cookieSlug = (await cookies()).get("wo_host")?.value || ""
  const match = host.split(":")[0].match(/^([a-z0-9-]+)\.aksaraa\.com$/)
  const orgParam = new URL(req.url).searchParams.get("org") || ""
  const slug =
    orgParam ||
    cookieSlug ||
    (match && !["www", "app", "api", "cdn", "wp", "wedding", "wedding-stg", "stg", "education", "ceriavite", "art", "admin", "ops"].includes(match[1]) ? match[1] : "")

  let name = "Portal Klien"
  let appName = "Portal Klien"
  let theme = "#B34E3F"
  let background = "#FBF8F3"
  if (slug) {
    const { data } = await supabaseAdmin
      .from("organizations")
      .select("name, app_name, primary_color, accent_color, logo_url")
      .eq("slug", slug)
      .maybeSingle()
    appName = data?.app_name?.trim() || data?.name || "Portal Klien"
    name = appName
    theme = data?.primary_color || theme
    background = "#FBF8F3"
  }

  return NextResponse.json(
    {
      name,
      short_name: appName.slice(0, 12),
      start_url: slug ? `/portal/${slug}` : "/portal",
      scope: "/portal",
      display: "standalone",
      background_color: background,
      theme_color: theme,
      icons: [
        { src: slug ? `/portal/icon?org=${encodeURIComponent(slug)}` : "/portal/icon", sizes: "512x512", type: "image/png", purpose: "any" },
        { src: slug ? `/portal/icon?org=${encodeURIComponent(slug)}` : "/portal/icon", sizes: "512x512", type: "image/png", purpose: "maskable" },
      ],
    },
    { headers: { "Content-Type": "application/manifest+json", "Cache-Control": "public, max-age=300" } },
  )
}
