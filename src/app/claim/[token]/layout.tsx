import type { Metadata } from "next"
import { hashClaimToken } from "@/lib/claimToken"
import { supabaseAdmin } from "@/lib/supabase"
import { getOrganizationOgById } from "@/lib/orgOg"

export async function generateMetadata({ params }: { params: Promise<{ token: string }> }): Promise<Metadata> {
  const { token } = await params
  const { data: profile } = await supabaseAdmin
    .from("wedding_profiles")
    .select("organization_id")
    .eq("claim_token_hash", hashClaimToken(token))
    .maybeSingle()

  const brand = profile?.organization_id ? await getOrganizationOgById(profile.organization_id) : null
  const title = brand?.name ? `Aktivasi undangan | ${brand.name}` : "Aktivasi undangan"
  const description = brand?.name
    ? `Buat PIN dan buka dashboard undangan Anda bersama ${brand.name}.`
    : "Buat PIN dan buka dashboard undangan Anda."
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

export default function ClaimLayout({ children }: { children: React.ReactNode }) {
  return children
}
