import type { Metadata } from "next"
import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import DashboardShell from "@/components/dashboard/DashboardShell"
import { canAccessProfile } from "@/lib/requireProfileAccess"
import { supabaseAdmin } from "@/lib/supabase"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>
}): Promise<Metadata> {
  const { id } = await params
  const { data } = await supabaseAdmin
    .from("wedding_profiles")
    .select("bride_name, groom_name, organization_id")
    .eq("id", id)
    .maybeSingle()

  let orgName: string | null = null
  if (data?.organization_id) {
    const { data: org } = await supabaseAdmin
      .from("organizations")
      .select("name")
      .eq("id", data.organization_id)
      .maybeSingle()
    orgName = org?.name || null
  }

  const couple = [data?.groom_name, data?.bride_name].filter(Boolean).join(" & ")
  const title = couple
    ? orgName
      ? `Undangan ${couple} | ${orgName}`
      : `Undangan ${couple}`
    : orgName
      ? `Dashboard Undangan | ${orgName}`
      : "Dashboard Undangan"
  const description = orgName
    ? `Kelola undangan, tamu, dan RSVP bersama ${orgName}.`
    : "Kelola undangan, tamu, dan RSVP Anda."

  return {
    title: { absolute: title },
    description,
    robots: { index: false, follow: false },
    openGraph: { title, description, siteName: orgName || undefined },
    twitter: { card: "summary", title, description },
  }
}

export default async function DashboardLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ id: string }>
}) {
  const { id } = await params

  // The API routes are session-gated, so an expired cookie used to render a
  // shell whose panels all came back empty. Send the visitor to login instead.
  const store = await cookies()
  const cookieHeader = store
    .getAll()
    .map((c) => `${c.name}=${c.value}`)
    .join("; ")
  const allowed = await canAccessProfile(
    new Request("http://internal/dashboard", { headers: { cookie: cookieHeader } }),
    id,
  )
  if (!allowed) redirect("/login")

  return (
    <>
      <DashboardShell id={id}>{children}</DashboardShell>
    </>
  )
}
