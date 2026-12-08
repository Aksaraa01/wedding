"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import type { CSSProperties, ReactNode } from "react"

type TransitionLinkProps = {
  href: string
  children: ReactNode
  className?: string
  label?: string
  accent?: string
  logo?: string | null
  name?: string
  target?: string
  rel?: string
  style?: CSSProperties
}

/** Internal link that shows the branded route transition before navigating. */
export default function TransitionLink({
  href,
  children,
  className,
  label,
  accent,
  logo,
  name,
  target,
  rel,
  style,
}: TransitionLinkProps) {
  const router = useRouter()

  function onClick(event: React.MouseEvent<HTMLAnchorElement>) {
    if (
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      event.button !== 0 ||
      target === "_blank"
    ) {
      return
    }
    event.preventDefault()
    if (typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent("aksaraa:transition", { detail: { label, accent, logo, name } }),
      )
    }
    router.prefetch(href)
    router.push(href)
  }

  return (
    <Link href={href} className={className} target={target} rel={rel} style={style} onClick={onClick}>
      {children}
    </Link>
  )
}
