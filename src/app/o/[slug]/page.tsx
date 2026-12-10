import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { OrgSite, loadOrganizationSite, organizationSiteMetadata } from "@/components/wo-site/OrgSite"

export const revalidate = 300

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  return (await organizationSiteMetadata(slug)) || { title: "Organizer" }
}

export default async function OrganizationSitePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const data = await loadOrganizationSite(slug)
  if (!data) notFound()
  return <OrgSite data={data} />
}
