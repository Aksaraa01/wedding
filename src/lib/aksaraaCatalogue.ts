import { supabaseAdmin } from "@/lib/supabase"
import { getPriceBook } from "@/lib/priceBook"
import { FEATURE_LABELS } from "@/lib/opsConstants"

export type CatalogueGroupKey = "undangan" | "dgb" | "galeri"

export type CatalogueItem = {
  code: string
  name: string
  description: string
  group: CatalogueGroupKey
  price: number
  price_is_from: boolean
  old_price: number | null
  commission_percent: number
  commission_max: number
  commission: number
  net: number
  features: string[]
}

export type CatalogueGroup = {
  key: CatalogueGroupKey
  label: string
  note: string
  items: CatalogueItem[]
}

const GROUPS: { key: CatalogueGroupKey; label: string; note: string; codes: string[] }[] = [
  {
    key: "undangan",
    label: "Undangan Digital",
    note: "Website undangan, RSVP, buku tamu, galeri foto tamu, dan tautan tamu.",
    codes: ["essential", "signature", "prestige", "elite"],
  },
  {
    key: "dgb",
    label: "Buku Tamu Digital",
    note: "Perangkat check-in QR untuk hari-H, lengkap dengan laporan tamu.",
    codes: ["dgb_sistem", "dgb_pro", "dgb_premium", "dgb_prestige"],
  },
  {
    key: "galeri",
    label: "Galeri Tamu",
    note: "Galeri kenangan dari tamu. Harga mengikuti jumlah foto dan tamu.",
    codes: ["gt"],
  },
]

export const COMMISSION_PERCENT = 20

/** Official price minus the organizer's capped reseller margin. */
export function commissionFor(price: number, percent: number, maxAmount: number) {
  const raw = Math.round((Math.max(0, price) * Math.max(0, percent)) / 100)
  const capped = maxAmount > 0 ? Math.min(raw, maxAmount) : raw
  const commission = Math.max(0, capped)
  return { commission, net: Math.max(0, price - commission) }
}

export async function getAksaraaCatalogue(
  organizationId?: string | null,
): Promise<{ groups: CatalogueGroup[]; site_url: string }> {
  const [book, commissions, orgCommissions, galeri] = await Promise.all([
    getPriceBook(),
    supabaseAdmin.from("package_commissions").select("package_code, percent, max_amount, is_active"),
    organizationId
      ? supabaseAdmin
          .from("organization_commissions")
          .select("package_code, percent, max_amount, is_active")
          .eq("organization_id", organizationId)
      : Promise.resolve({ data: [] as { package_code: string; percent: number; max_amount: number; is_active: boolean }[] }),
    supabaseAdmin.from("galeri_tiers").select("price").order("price", { ascending: true }).limit(1),
  ])

  const commissionMap = new Map(
    (commissions.data || []).map((row) => [
      String(row.package_code),
      {
        percent: Number(row.percent) || COMMISSION_PERCENT,
        max: Number(row.max_amount) || 0,
        active: row.is_active !== false,
      },
    ]),
  )
  // Organizer overrides win over the platform default.
  for (const row of orgCommissions.data || []) {
    commissionMap.set(String(row.package_code), {
      percent: Number(row.percent) || COMMISSION_PERCENT,
      max: Number(row.max_amount) || 0,
      active: row.is_active !== false,
    })
  }

  const codes = GROUPS.flatMap((group) => group.codes)
  const [{ data: packages }, { data: features }] = await Promise.all([
    supabaseAdmin.from("packages").select("code, name, description, base_price, price_old, is_active").in("code", codes),
    supabaseAdmin.from("package_features").select("package_code, feature_code").in("package_code", codes),
  ])

  const packageMap = new Map((packages || []).map((row) => [String(row.code), row]))
  const featureMap = new Map<string, string[]>()
  for (const row of features || []) {
    const key = String(row.package_code)
    const list = featureMap.get(key) || []
    list.push(FEATURE_LABELS[String(row.feature_code)] || String(row.feature_code))
    featureMap.set(key, list)
  }

  const galeriFrom = Number(galeri.data?.[0]?.price) || 0

  const groups: CatalogueGroup[] = GROUPS.map((group) => {
    const items: CatalogueItem[] = []
    for (const code of group.codes) {
      const row = packageMap.get(code)
      if (!row || row.is_active === false) continue
      const commission = commissionMap.get(code)
      if (commission && !commission.active) continue

      const isGaleri = code === "gt"
      const price = isGaleri ? galeriFrom : Number(book.base[code]) || 0
      const percent = commission?.percent ?? COMMISSION_PERCENT
      const cap = commission?.max ?? 0
      const { commission: amount, net } = commissionFor(price, percent, cap)

      items.push({
        code,
        name: String(row.name),
        description: String(row.description || ""),
        group: group.key,
        price,
        price_is_from: isGaleri,
        old_price: isGaleri ? null : book.old[code] ?? null,
        commission_percent: percent,
        commission_max: cap,
        commission: amount,
        net,
        features: (featureMap.get(code) || []).slice(0, 6),
      })
    }
    return { key: group.key, label: group.label, note: group.note, items }
  }).filter((group) => group.items.length > 0)

  return { groups, site_url: process.env.NEXT_PUBLIC_SITE_URL || "https://wedding.aksaraa.com" }
}
