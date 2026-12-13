"use client"

import { PROJECT_SECTIONS, useActiveSection } from "@/components/portal/useProjectSection"

/**
 * In-project navigation: the four sections of one project, styled like the
 * production floating navbar (dark pill, brown active icon).
 */
export default function PortalProjectNav() {
  const active = useActiveSection()

  return (
    <nav className="fixed inset-x-3 z-40 lg:hidden" style={{ bottom: "calc(env(safe-area-inset-bottom) + 12px)" }}>
      <div className="mx-auto flex max-w-md items-center rounded-full bg-[#1b1a18] px-2 py-2 shadow-[0_18px_40px_rgba(0,0,0,0.35)]">
        {PROJECT_SECTIONS.map((item) => {
          const isActive = active === item.id
          return (
            <a
              key={item.id}
              href={`#${item.id}`}
              className="flex flex-1 flex-col items-center gap-1"
              aria-current={isActive ? "true" : undefined}
            >
              <span
                className={`flex h-8 w-10 items-center justify-center rounded-full ${
                  isActive ? "bg-brand-terracotta text-white" : "text-[#a8a29a]"
                }`}
              >
                <span className="material-symbols-outlined text-[20px]">{item.icon}</span>
              </span>
              <span
                className={`text-[8px] font-label-md uppercase tracking-[0.08em] ${
                  isActive ? "text-white" : "text-[#a8a29a]"
                }`}
              >
                {item.label}
              </span>
            </a>
          )
        })}
      </div>
    </nav>
  )
}
