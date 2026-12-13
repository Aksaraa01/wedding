import OrderClaimForm from "@/components/order/OrderClaimForm"

export const dynamic = "force-dynamic"

export const metadata = {
  title: { absolute: "Aktifkan akun portal" },
  robots: { index: false, follow: false },
}

export default async function ClaimOrderPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params
  return <OrderClaimForm token={token} />
}
