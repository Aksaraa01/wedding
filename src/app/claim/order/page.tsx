import Link from "next/link"
import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import { findOrderByClaimToken } from "@/lib/orderService"
import { ORDER_CLAIM_COOKIE } from "@/lib/orderClaim"

export const dynamic = "force-dynamic"

export const metadata = {
  title: { absolute: "Selesaikan klaim pesanan" },
  robots: { index: false, follow: false },
}

export default async function ClaimOrderResumePage() {
  const store = await cookies()
  const token = store.get(ORDER_CLAIM_COOKIE)?.value || ""
  const order = token ? await findOrderByClaimToken(token) : null

  if (order) {
    const org = Array.isArray(order.organizations) ? order.organizations[0] : order.organizations
    if (order.status === "unclaimed" && !order.claimed_at && org?.slug) {
      redirect(`/claim/order/${token}`)
    }
    if (org?.slug) redirect(`/portal/${org.slug}`)
  }

  return (
    <main className="min-h-screen bg-[#FBF8F3] text-[#1A1817] flex items-center justify-center px-5 py-12">
      <div className="w-full max-w-md border border-black/10 bg-white p-6 text-center">
        <span className="material-symbols-outlined text-[32px] text-[#9a9188]">shopping_bag</span>
        <h1 className="mt-3 font-headline-sm text-xl">Tidak ada pesanan yang menunggu klaim</h1>
        <p className="mt-2 text-sm text-[#6b6259]">
          Tautan klaim mungkin sudah dipakai atau kedaluwarsa. Masuk ke portal dengan nomor WhatsApp dan PIN Anda, atau hubungi organizer.
        </p>
        <Link href="/" className="mt-5 inline-block px-4 py-2.5 text-[10px] font-label-md uppercase tracking-[0.14em] text-white bg-[#8D4D39]">
          Kembali
        </Link>
      </div>
    </main>
  )
}
