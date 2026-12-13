import { NextResponse } from "next/server"
import { cookies, headers } from "next/headers"
import { supabaseAdmin } from "@/lib/supabase"

export const dynamic = "force-dynamic"

/** Square PWA icon from the organizer logo (or its initial on the brand colour). */
export async function GET(req: Request) {
  const host = ((await headers()).get("host") || "").split(":")[0].toLowerCase()
  const cookieSlug = (await cookies()).get("wo_host")?.value || ""
  const match = host.match(/^([a-z0-9-]+)\.aksaraa\.com$/)
  const reserved = ["www", "app", "api", "cdn", "wp", "wedding", "wedding-stg", "stg", "education", "ceriavite", "art", "admin", "ops"]
  const orgParam = new URL(req.url).searchParams.get("org") || ""
  const slug = orgParam || cookieSlug || (match && !reserved.includes(match[1]) ? match[1] : "")

  let logo: string | null = null
  let initial = "A"
  let color = "#B34E3F"
  if (slug) {
    const { data } = await supabaseAdmin
      .from("organizations")
      .select("name, logo_url, primary_color")
      .eq("slug", slug)
      .maybeSingle()
    logo = data?.logo_url || null
    initial = (data?.name || "A").trim().slice(0, 1).toUpperCase()
    color = data?.primary_color || color
  }

  const fallbackSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512"><rect width="512" height="512" fill="${color}"/><text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" font-family="Georgia, serif" font-size="260" fill="#ffffff">${initial}</text></svg>`

  try {
    const { default: sharp } = await import("sharp")
    const source = logo
      ? Buffer.from(await (await fetch(logo, { cache: "no-store" })).arrayBuffer())
      : Buffer.from(fallbackSvg)
    const png = await sharp(source)
      .resize(512, 512, { fit: "contain", background: color })
      .flatten({ background: color })
      .png()
      .toBuffer()
    return new NextResponse(new Uint8Array(png), {
      headers: { "Content-Type": "image/png", "Cache-Control": "public, max-age=3600" },
    })
  } catch {
    return NextResponse.redirect(new URL("/icon.svg", `https://${host || "wedding.aksaraa.com"}`))
  }
}
