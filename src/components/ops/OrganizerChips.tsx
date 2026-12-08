import Link from "next/link"

export type OrganizerChipData = {
  id: string
  name: string
  slug: string
  plan_code?: string | null
  status?: string | null
  vertical?: string | null
  primary_color?: string | null
}

const PLAN_STYLE: Record<string, string> = {
  starter: "border-slate-300 bg-slate-50 text-slate-700",
  growth: "border-blue-300 bg-blue-50 text-blue-800",
  enterprise: "border-violet-300 bg-violet-50 text-violet-800",
}

const STATUS_STYLE: Record<string, string> = {
  active: "border-emerald-300 bg-emerald-50 text-emerald-800",
  invited: "border-amber-300 bg-amber-50 text-amber-800",
  draft: "border-neutral-300 bg-neutral-50 text-neutral-700",
  suspended: "border-red-300 bg-red-50 text-red-700",
}

const VERTICAL_LABEL: Record<string, string> = {
  wedding: "Wedding Organizer",
  salon: "Salon / Beauty",
  photography: "Photography",
  event: "Event Organizer",
  other: "Lainnya",
}

export default function OrganizerChips({
  org,
  href,
  showMeta = false,
}: {
  org: OrganizerChipData
  href?: string
  showMeta?: boolean
}) {
  const color = org.primary_color || "#8D4D39"
  const nameChip = (
    <span
      className="inline-flex max-w-full items-center gap-1.5 rounded-full border px-2 py-0.5 text-[9px] font-label-md uppercase tracking-wider"
      style={{ borderColor: `${color}66`, backgroundColor: `${color}14`, color: "#1A1817" }}
    >
      <span className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ backgroundColor: color }} />
      <span className="truncate">{org.name}</span>
    </span>
  )

  return (
    <span className="inline-flex flex-wrap items-center gap-1.5">
      {href ? (
        <Link href={href} className="hover:opacity-80" title={`Buka ${org.name} di organizer`}>
          {nameChip}
        </Link>
      ) : (
        nameChip
      )}
      {showMeta && org.plan_code && (
        <span className={`rounded-full border px-2 py-0.5 text-[9px] font-label-md uppercase tracking-wider ${PLAN_STYLE[org.plan_code] || PLAN_STYLE.starter}`}>
          {org.plan_code}
        </span>
      )}
      {showMeta && org.status && (
        <span className={`rounded-full border px-2 py-0.5 text-[9px] font-label-md uppercase tracking-wider ${STATUS_STYLE[org.status] || STATUS_STYLE.draft}`}>
          {org.status === "active" ? "Aktif" : org.status === "invited" ? "Menunggu owner" : org.status}
        </span>
      )}
      {showMeta && org.vertical && (
        <span className="rounded-full border border-outline-variant bg-surface-container-low px-2 py-0.5 text-[9px] font-label-md uppercase tracking-wider text-on-surface-variant">
          {VERTICAL_LABEL[org.vertical] || org.vertical}
        </span>
      )}
    </span>
  )
}
