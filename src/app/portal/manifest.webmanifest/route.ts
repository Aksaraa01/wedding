import { NextResponse } from "next/server"
import { headers, cookies } from "next/headers"
import { supabaseAdmin } from "@/lib/supabase"

export const dynamic = "force-dynamic"

/** Per-tenant PWA manifest so the client portal installs with the organizer brand. */
export async function GET() {
  const host = (await headers()).get("host") || ""
  const cookieSlug = (await cookies()).get("wo_host")?.value || ""
  const match = host.split(":")[0].match(/^([a-z0-9-]+)\.aksaraa\.com$/)
  const slug = cookieSlug || (match && !["www", "app", "api", "cdn", "wp", "wedding"].includes(match[1]) ? match[1] : "")

  let name = "Portal Klien"
  let theme = "#B34E3F"
  let background = "#FBF8F3"
  if (slug) {
    const { data } = await supabaseAdmin
      .from("organizations")
      .select("name, primary_color, accent_color")
      .eq("slug", slug)
      .maybeSingle()
    if (data?.name) name = `${data.name} · Portal Klien`
    theme = data?.primary_color || theme
    background = "#FBF8F3"
  }

  return NextResponse.json(
    {
      name,
      short_name: "Portal Klien",
      start_url: "/portal",
      scope: "/portal",
      display: "standalone",
      background_color: background,
      theme_color: theme,
      icons: [
        { src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
      ],
    },
    { headers: { "Content-Type": "application/manifest+json", "Cache-Control": "public, max-age=300" } },
  )
}
