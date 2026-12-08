import type { Metadata } from "next"
import AcceptInviteForm from "@/components/organizer/AcceptInviteForm"

export const metadata: Metadata = { title: "Aktivasi Akun Organizer | Aksaraa" }

export default async function AcceptInvitePage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params
  return <AcceptInviteForm token={token} />
}
