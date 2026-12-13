"use client"

import { PROJECT_SECTIONS, useActiveSection } from "@/components/portal/useProjectSection"

/**
 * Quick jumps between the four parts of one project. The floating navbar is
 * mobile-only, so this row keeps the same sections reachable on wider screens.
 */
export default function PortalProjectChips() {
  const active = useActiveSection()

  return (
    <nav
      aria-label="Bagian proyek"
      className="sticky top-16 z-20 -mx-4 overflow-x-auto bg-[#FBF8F3]/95 px-4 py-2 backdrop-blur sm:-mx-5 sm:px-5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
    >
      <div className="flex w-max items-center gap-1.5 sm:w-auto">
        {PROJECT_SECTIONS.map((item) => {
          const isActive = active === item.id
          return (
            <a
              key={item.id}
              href={`#${item.id}`}
              aria-current={isActive ? "true" : undefined}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-[10px] font-label-md uppercase tracking-[0.1em] transition-colors ${
                isActive
                  ? "border-brand-terracotta bg-brand-terracotta text-white"
                  : "border-black/10 bg-white text-[#6b6259] hover:text-[#1A1817]"
              }`}
            >
              <span className="material-symbols-outlined text-[14px] leading-none">{item.icon}</span>
              {item.label}
            </a>
          )
        })}
      </div>
    </nav>
  )
}
