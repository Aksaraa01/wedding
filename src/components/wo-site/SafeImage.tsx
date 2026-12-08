"use client"

import { useState } from "react"

type SafeImageProps = {
  src: string | null | undefined
  alt: string
  className?: string
  placeholderClassName?: string
}

/** Image that degrades to a branded placeholder instead of a broken icon. */
export default function SafeImage({ src, alt, className = "", placeholderClassName = "" }: SafeImageProps) {
  const [failed, setFailed] = useState(false)
  if (!src || failed) {
    return (
      <div className={`flex items-center justify-center bg-black/5 text-black/30 ${placeholderClassName || className}`}>
        <span className="material-symbols-outlined text-[28px]">image</span>
      </div>
    )
  }
  return <img src={src} alt={alt} className={className} onError={() => setFailed(true)} />
}
