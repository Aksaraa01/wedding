"use client"

import { copyPlainText } from "@/lib/clipboard"

type Props = {
  value: string
  label: string
  className?: string
}

/** Copies a reference (order/project number) as plain text. */
export default function CopyTextButton({ value, label, className = "" }: Props) {
  return (
    <button
      type="button"
      onClick={(event) => {
        event.preventDefault()
        event.stopPropagation()
        void copyPlainText(value)
      }}
      aria-label={`Salin ${label}`}
      title={`Salin ${label}`}
      className={`inline-flex h-[18px] w-[18px] shrink-0 items-center justify-center border border-brand-border/70 text-brand-slate hover:text-brand-charcoal ${className}`}
    >
      <span className="material-symbols-outlined text-[11px]">content_copy</span>
    </button>
  )
}
