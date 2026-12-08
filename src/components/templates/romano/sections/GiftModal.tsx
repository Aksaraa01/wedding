"use client"

import { useEffect, useState } from "react"
import { copyPlainText } from "@/lib/clipboard"

interface GiftAccount {
  provider_name?: string
  account_number?: string
  account_name?: string
  type?: string
}

interface GiftModalProps {
  title: string
  intro: string
  accounts: GiftAccount[]
  address?: string
  addressName?: string
  addressTitle: string
  copyLabel: string
  copiedLabel: string
  closeLabel: string
  onClose: () => void
}

// Romano — the reference's gift panel, reopened as a right-hand sheet. The
// reference printed third-party bank logos on a card; per the playbook we render
// the provider name in the same gold type instead of borrowing those images.
export default function GiftModal({
  title,
  intro,
  accounts,
  address,
  addressName,
  addressTitle,
  copyLabel,
  copiedLabel,
  closeLabel,
  onClose,
}: GiftModalProps) {
  const [copied, setCopied] = useState("")

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose()
    }
    window.addEventListener("keydown", onKey)
    const previous = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => {
      window.removeEventListener("keydown", onKey)
      document.body.style.overflow = previous
    }
  }, [onClose])

  const copy = async (value: string, id: string) => {
    const ok = await copyPlainText(value)
    if (!ok) return
    setCopied(id)
    window.setTimeout(() => setCopied(""), 2200)
  }

  return (
    <div className="romano-gift" role="dialog" aria-modal="true" aria-label={title} onClick={onClose}>
      <div className="romano-gift__panel" onClick={(event) => event.stopPropagation()}>
        <button type="button" className="romano-gift__close" onClick={onClose} aria-label={closeLabel}>
          ×
        </button>
        <h2 className="romano-gift__title">{title}</h2>
        <p className="romano-gift__intro">{intro}</p>

        {accounts.map((account, i) => {
          const id = `account-${i}`
          const number = account.account_number || ""
          return (
            <div className="romano-gift__card" key={id}>
              {account.provider_name ? <p className="romano-gift__provider">{account.provider_name}</p> : null}
              <img className="romano-gift__chip" src="/templates/romano/chip-atm.webp" alt="" />
              <p className="romano-gift__number">{number}</p>
              {account.account_name ? <p className="romano-gift__name">{account.account_name}</p> : null}
              {number ? (
                <button
                  type="button"
                  className="romano-gift__copy"
                  onClick={() => void copy(number, id)}
                >
                  {copied === id ? copiedLabel : copyLabel}
                </button>
              ) : null}
            </div>
          )
        })}

        {address ? (
          <div className="romano-gift__address">
            <p className="romano-gift__address-name">{addressTitle}</p>
            {addressName ? <p className="romano-gift__name">{addressName}</p> : null}
            <p className="romano-gift__address-text">{address}</p>
            <button
              type="button"
              className="romano-gift__copy"
              onClick={() => void copy([addressName, address].filter(Boolean).join("\n"), "address")}
            >
              {copied === "address" ? copiedLabel : copyLabel}
            </button>
          </div>
        ) : null}
      </div>
    </div>
  )
}
