import type { Metadata } from "next"
import { notFound, redirect } from "next/navigation"
import { cookies } from "next/headers"
import { supabaseAdmin } from "@/lib/supabase"
import OrderCatalogue, { type OrderPackage } from "@/components/order/OrderCatalogue"
import { resolveCoupleUser } from "@/lib/portalAuth"
import { resolveOrderFormFields } from "@/lib/orderFormConfig"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: { absolute: "Pesan paket | Portal klien" },
  robots: { index: false, follow: false },
}

export default async function PortalOrderCataloguePage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>
  searchParams: Promise<{ pkg?: string }>
}) {
  const { slug } = await params
  const { pkg: initialPackageId } = await searchParams

  const { data: org } = await supabaseAdmin
    .from("organizations")
    .select("id, slug, name, vertical, logo_url, primary_color, accent_color, whatsapp, is_active, status")
    .eq("slug", slug)
    .maybeSingle()
  if (!org || !org.is_active || org.status === "suspended") notFound()

  const store = await cookies()
  const cookieHeader = store.getAll().map((c) => `${c.name}=${c.value}`).join("; ")
  const couple = await resolveCoupleUser(new Request("http://internal/portal", { headers: { cookie: cookieHeader } }))
  if (!couple || (couple.org && couple.org !== org.id)) redirect(`/portal/${slug}`)

  const { data: site } = await supabaseAdmin
    .from("organization_sites")
    .select("content, status")
    .eq("organization_id", org.id)
    .maybeSingle()

  const { data: packages } = await supabaseAdmin
    .from("wo_packages")
    .select("id, name, description, category, group_name, price, inclusions, cover_url, media, is_featured")
    .eq("organization_id", org.id)
    .eq("is_active", true)
    .order("sort_order", { ascending: true })

  const { data: user } = await supabaseAdmin
    .from("users")
    .select("phone_number")
    .eq("id", couple.userId)
    .maybeSingle()
  const { data: lastOrder } = await supabaseAdmin
    .from("client_orders")
    .select("contact_name")
    .eq("organization_id", org.id)
    .eq("user_id", couple.userId)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle()

  const rows = (packages || []) as OrderPackage[]

  return (
    <OrderCatalogue
      org={{
        slug: org.slug,
        name: org.name,
        logo_url: org.logo_url,
        primary_color: org.primary_color || "#8D4D39",
        accent_color: org.accent_color || "#B89058",
        whatsapp: org.whatsapp,
      }}
      vertical={org.vertical}
      fields={resolveOrderFormFields(org.vertical, (site?.content as { orderForm?: { fields?: unknown } } | null)?.orderForm?.fields)}
      packages={rows.map((pkg) => ({ ...pkg, category: pkg.group_name || pkg.category || null, price: Number(pkg.price) || 0, inclusions: pkg.inclusions || [], media: pkg.media || [] }))}
      source="portal"
      loggedIn
      initialName={String(lastOrder?.contact_name || "")}
      initialPhone={String(user?.phone_number || "")}
      initialPackageId={initialPackageId}
      backHref={`/portal/${org.slug}`}
    />
  )
}
