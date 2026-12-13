import type { Metadata, Viewport } from "next"
import { supabaseAdmin } from "@/lib/supabase"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const { data } = await supabaseAdmin
    .from("organizations")
    .select("name, app_name")
    .eq("slug", slug)
    .maybeSingle()
  const appName = data?.app_name?.trim() || data?.name || "Portal Klien"
  return {
    manifest: `/portal/manifest.webmanifest?org=${encodeURIComponent(slug)}`,
    appleWebApp: { capable: true, title: appName, statusBarStyle: "default" },
    icons: { apple: `/portal/icon?org=${encodeURIComponent(slug)}` },
  }
}

export async function generateViewport({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Viewport> {
  const { slug } = await params
  const { data } = await supabaseAdmin
    .from("organizations")
    .select("primary_color")
    .eq("slug", slug)
    .maybeSingle()
  return { themeColor: data?.primary_color || "#B34E3F" }
}

export default function PortalOrganizationLayout({ children }: { children: React.ReactNode }) {
  return children
}
