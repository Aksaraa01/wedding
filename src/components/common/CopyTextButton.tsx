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
      className={`shrink-0 text-[9px] font-label-md uppercase tracking-widest text-brand-terracotta underline decoration-brand-terracotta/40 underline-offset-2 hover:text-brand-charcoal ${className}`}
    >
      Copy
    </button>
  )
}
