"use client"

import Link from "next/link"

export type PortalTabItem = {
  href: string
  label: string
  icon: string
  active?: boolean
  external?: boolean
}

type Props = {
  items: PortalTabItem[]
}

/**
 * Production floating bottom navigation: dark rounded pill, icon + small label.
 * Shared by the client portal and the WO back office.
 */
export default function PortalTabBar({ items }: Props) {
  return (
    <nav
      className="fixed inset-x-3 z-40 lg:hidden"
      style={{ bottom: "calc(env(safe-area-inset-bottom) + 12px)" }}
    >
      <div className="flex items-center rounded-full bg-[#1b1a18] px-2 py-2 shadow-[0_18px_40px_rgba(0,0,0,0.35)]">
        {items.map((item) => {
          const className = "flex flex-1 flex-col items-center gap-1"
          const content = (
            <>
              <span
                className={`flex h-8 w-10 items-center justify-center rounded-full ${item.active ? "bg-brand-terracotta text-white" : "text-[#a8a29a]"}`}
              >
                <span className="material-symbols-outlined text-[20px]">{item.icon}</span>
              </span>
              <span className={`text-[8px] font-label-md uppercase tracking-[0.08em] ${item.active ? "text-white" : "text-[#a8a29a]"}`}>
                {item.label}
              </span>
            </>
          )
          if (item.external) {
            return (
              <a key={`${item.label}-${item.href}`} href={item.href} target="_blank" rel="noreferrer" className={className}>
                {content}
              </a>
            )
          }
          return (
            <Link key={`${item.label}-${item.href}`} href={item.href} className={className}>
              {content}
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
