import type { Metadata } from "next"
import { notFound, redirect } from "next/navigation"
import { cookies, headers } from "next/headers"
import Link from "next/link"
import { organizerSiteHref } from "@/lib/organizerUrl"
import { supabaseAdmin } from "@/lib/supabase"
import PortalLoginForm from "@/components/portal/PortalLoginForm"
import { getOrganizationOg } from "@/lib/orgOg"
import { COUPLE_COOKIE, verifySession } from "@/lib/sessionToken"

export const dynamic = "force-dynamic"

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const brand = await getOrganizationOg(slug)
  const title = brand?.name ? `Portal Klien | ${brand.name}` : "Portal Klien"
  const description = brand?.name
    ? `Pantau persiapan, pembayaran, dan undangan Anda bersama ${brand.name}.`
    : "Pantau persiapan, pembayaran, dan undangan Anda."
  return {
    title: { absolute: title },
    description,
    openGraph: {
      title,
      description,
      siteName: brand?.name,
      images: brand?.image ? [{ url: brand.image }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: brand?.image ? [brand.image] : undefined,
    },
  }
}

export default async function PortalLoginPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const { data: org } = await supabaseAdmin
    .from("organizations")
    .select("id, slug, name, logo_url, primary_color, accent_color, whatsapp, status, is_active")
    .eq("slug", slug)
    .maybeSingle()

  if (!org || !org.is_active || org.status === "suspended") notFound()

  // A valid session must not land on the login sheet again, especially when
  // the portal is opened from the installed app (start_url is /portal).
  const session = await verifySession((await cookies()).get(COUPLE_COOKIE)?.value, "couple")
  if (session?.sub) {
    const { data: ownProfile } = await supabaseAdmin
      .from("wedding_profiles")
      .select("id")
      .eq("id", session.sub)
      .eq("organization_id", org.id)
      .maybeSingle()
    if (ownProfile) {
      const host = ((await headers()).get("host") || "").split(":")[0].toLowerCase()
      const label = host.split(".")[0]
      const onTenantHost =
        /^[a-z0-9-]+\.aksaraa\.com$/.test(host) &&
        !["www", "app", "api", "cdn", "wp", "wedding", "education", "ceriavite"].includes(label)
      redirect(onTenantHost ? `/portal/${ownProfile.id}` : `/portal/${org.slug}/${ownProfile.id}`)
    }
  }

  const accent = org.primary_color || "#8D4D39"

  return (
    <main className="min-h-screen bg-[#FBF8F3] text-[#1A1817] flex items-center justify-center px-5 py-12">
      <div className="w-full max-w-md">
        <Link href={organizerSiteHref(org.slug)} className="inline-flex items-center gap-2 mb-8">
          {org.logo_url ? (
            <img src={org.logo_url} alt="" className="h-9 w-9 object-cover" />
          ) : (
            <span className="w-9 h-9 flex items-center justify-center text-white text-sm" style={{ backgroundColor: accent }}>{org.name.slice(0, 1)}</span>
          )}
          <span className="font-label-md text-[11px] uppercase tracking-[0.18em]">{org.name}</span>
        </Link>

        <p className="font-label-md text-[10px] uppercase tracking-[0.22em] mb-3" style={{ color: accent }}>Portal klien</p>
        <h1 className="font-headline-md text-3xl">Pantau persiapan pernikahan Anda.</h1>
        <p className="mt-2 text-sm text-[#6b6259]">Masuk dengan nomor WhatsApp dan PIN yang diberikan organizer.</p>

        <div className="mt-8 bg-white border border-black/10 p-5">
          <PortalLoginForm slug={org.slug} orgName={org.name} accent={accent} />
        </div>

        <p className="mt-5 text-[11px] text-[#6b6259]">
          Lupa PIN? Hubungi organizer Anda. Halaman ini hanya untuk klien {org.name}.
        </p>
        {org.whatsapp && (
          <a
            href={`https://wa.me/${String(org.whatsapp).replace(/\D/g, "").replace(/^0/, "62")}?text=${encodeURIComponent(`Halo ${org.name}, saya lupa PIN portal klien. Mohon bantuannya.`)}`}
            target="_blank"
            rel="noreferrer"
            className="mt-3 inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-[10px] font-label-md uppercase tracking-[0.14em] text-white"
            style={{ backgroundColor: accent }}
          >
            <span className="material-symbols-outlined text-[16px]">chat</span>
            Hubungi organizer
          </a>
        )}
        <Link href={organizerSiteHref(org.slug)} className="mt-5 inline-block text-[10px] font-label-md uppercase tracking-[0.14em] text-[#6b6259]">← Kembali ke website</Link>
      </div>
    </main>
  )
}
