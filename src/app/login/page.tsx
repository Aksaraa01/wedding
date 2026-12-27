"use client"

import { useState, useCallback, useRef, useEffect } from "react"
import { useRouter } from "next/navigation"
import PageTheme from "@/components/PageTheme"
import { waLink } from "@/lib/contact"
import { brandHomeHref, brandRegisterHref, isKidsHost } from "@/lib/eventHost"

export default function LoginPage() {
  const router = useRouter()
  const [phone, setPhone] = useState("")
  const [pin, setPin] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  // Same deployment serves Ceriavite on its own host: the back link, the brand
  // name and the sign-up target must follow the brand the visitor opened.
  const [kids, setKids] = useState(false)
  useEffect(() => setKids(isKidsHost()), [])
  const btnRef = useRef<HTMLButtonElement>(null)
  const pinRefs = useRef<(HTMLInputElement | null)[]>([])

  const handlePinChange = (idx: number, val: string) => {
    const d = val.replace(/\D/g, "").slice(-1)
    const arr = pin.split("")
    while (arr.length < 6) arr.push("")
    arr[idx] = d || ""
    const next = arr.join("").replace(/\D/g, "").slice(0, 6)
    setPin(next)
    if (d && idx < 5) pinRefs.current[idx + 1]?.focus()
  }

  const handlePinKeyDown = (idx: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !pin[idx] && idx > 0) {
      pinRefs.current[idx - 1]?.focus()
    }
    if (e.key === "ArrowLeft" && idx > 0) pinRefs.current[idx - 1]?.focus()
    if (e.key === "ArrowRight" && idx < 5) pinRefs.current[idx + 1]?.focus()
  }

  const handlePinPaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault()
    const t = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6)
    if (t) {
      setPin(t)
      const nextIdx = Math.min(t.length, 5)
      setTimeout(() => pinRefs.current[nextIdx]?.focus(), 0)
    }
  }

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault()
      setError("")
      setLoading(true)
      try {
        const res = await fetch("/api/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ phone, pin }),
        })
        const data = await res.json()
        if (!res.ok) {
          setError(data.error || "Gagal masuk")
          return
        }
        const target =
          typeof data.redirect === "string" && data.redirect && data.redirect !== "/dashboard/"
            ? data.redirect
            : data.wedding_profile_id
              ? `/dashboard/${data.wedding_profile_id}`
              : ""
        if (!target) {
          setError("Akun ini belum terhubung ke proyek undangan.")
          return
        }
        router.push(target)
      } catch {
        setError("Terjadi kesalahan. Silakan coba lagi.")
      } finally {
        setLoading(false)
      }
    },
    [phone, pin, router]
  )

  return (
    <>
      <PageTheme mode="light" />
      <style jsx>{`
        .input-line-focus:focus-within {
          border-bottom-width: 2px;
          border-color: #000000;
        }
        .stagger-in {
          animation: fadeIn 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards;
          opacity: 0;
          transform: translateY(10px);
        }
        @keyframes fadeIn {
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>

      <div className="h-screen flex flex-col overflow-hidden bg-background text-on-surface antialiased font-body-md text-body-md">
        <header className="fixed top-0 w-full z-50 bg-surface border-b border-outline-variant/20 h-20 flex justify-between items-center px-edge-margin-mobile md:px-edge-margin-desktop">
          <div
            onClick={() => router.push(brandHomeHref())}
            className="flex items-center cursor-pointer active:scale-95 transition-all w-10"
          >
            <span className="material-symbols-outlined text-primary">arrow_back</span>
          </div>
          <div className="font-headline-md text-headline-md text-primary tracking-[0.2em] uppercase">
            {kids ? "Ceriavite" : "Aksaraa"}
          </div>
          <div className="w-10" />
        </header>

        <main className="flex-1 relative flex items-center justify-center pt-20">
          <div className="absolute inset-0 z-0">
            <div className="absolute inset-0 bg-surface/60 z-10" />
            {kids ? (
              <div className="w-full h-full bg-[#3a0f18]" />
            ) : (
              <img
                alt="Aksaraa Editorial Background"
                className="w-full h-full object-cover object-center grayscale-[10%]"
                src="/images/login.png"
              />
            )}
          </div>

          <div className="relative z-20 w-full max-w-md px-4 md:px-edge-margin-mobile">
            <div
              className="bg-surface p-6 md:p-12 shadow-2xl space-y-6 md:space-y-12 stagger-in max-h-[90dvh] overflow-y-auto"
              style={{ animationDelay: "100ms" }}
            >
              <div className="text-center">
                <h1 className="font-headline-lg text-[22px] md:text-headline-lg mb-2">
                  Masuk ke Dasbor
                </h1>
              </div>

              <form className="space-y-8" onSubmit={handleSubmit}>
                <div className="group">
                  <label
                    className="font-label-md text-label-md uppercase text-on-surface-variant mb-2 block tracking-widest"
                    htmlFor="whatsapp"
                  >
                    Nomor Handphone
                  </label>
                  <div className="relative border-b border-on-background/20 input-line-focus transition-all duration-300">
                    <input
                      className="w-full bg-transparent border-none px-0 py-3 focus:ring-0 font-body-lg text-body-lg placeholder:text-outline/40"
                      id="whatsapp"
                      name="whatsapp"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="0812..."
                      type="tel"
                    />
                  </div>
                </div>

                <div className="group">
                  <label className="font-label-md text-label-md uppercase text-on-surface-variant mb-3 block tracking-widest">
                    PIN
                  </label>
                  <div className="flex justify-start gap-2 md:gap-3" onPaste={handlePinPaste}>
                    {Array.from({ length: 6 }).map((_, i) => (
                      <input
                        key={i}
                        ref={(el) => { pinRefs.current[i] = el }}
                        className="w-10 h-11 sm:w-11 sm:h-12 md:w-12 md:h-14 rounded-xl md:rounded-2xl border border-outline-variant/40 bg-surface text-center font-headline-md text-[18px] md:text-xl focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all placeholder:text-outline/30"
                        inputMode="numeric"
                        type="password"
                        autoComplete="off"
                        maxLength={1}
                        value={pin[i] || ""}
                        onChange={(e) => handlePinChange(i, e.target.value)}
                        onKeyDown={(e) => handlePinKeyDown(i, e)}
                        aria-label={`PIN digit ${i + 1}`}
                      />
                    ))}
                  </div>
                  <p className="mt-3 text-[11px] text-on-surface-variant/60 font-body-md italic">
                    PIN 6 digit yang dibuat saat pendaftaran
                  </p>
                </div>

                {error && (
                  <p className="text-error font-body-md text-body-md -mt-4">{error}</p>
                )}

                <div className="pt-4">
                  <button
                    ref={btnRef}
                    type="submit"
                    disabled={loading || !phone || pin.length !== 6}
                    className="w-full bg-primary text-on-primary py-5 font-label-md text-label-md uppercase tracking-[0.2em] border border-primary hover:bg-tertiary transition-all duration-500 active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed"
                    style={{ letterSpacing: "0.2em" }}
                    onMouseEnter={() => { if (btnRef.current) btnRef.current.style.letterSpacing = "0.25em" }}
                    onMouseLeave={() => { if (btnRef.current) btnRef.current.style.letterSpacing = "0.2em" }}
                  >
                    {loading ? "Memverifikasi..." : "Masuk"}
                  </button>
                </div>
              </form>

              <div className="pt-8 border-t border-outline-variant/30 text-center space-y-4">
                <div>
                  <span className="text-on-surface-variant font-body-md text-body-md mr-1">
                    Belum punya akun?
                  </span>
                  <button
                    onClick={() => router.push(brandRegisterHref())}
                    className="text-primary font-label-md text-label-md uppercase tracking-widest underline underline-offset-4 hover:opacity-80 transition-opacity"
                  >
                    Daftar Sekarang
                  </button>
                </div>
                <a
                  className="block text-on-surface-variant font-label-md text-label-md uppercase tracking-widest border-b border-transparent hover:border-primary transition-all duration-300"
                  href={waLink(kids ? "Halo Ceriavite, saya perlu bantuan soal undangan ananda.." : "Halo Aksaraa Wedding Saya perlu konsultasi mengenai..")}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Butuh bantuan akses?
                </a>
              </div>
            </div>
          </div>
        </main>

        <div className="fixed bottom-6 left-0 w-full z-50 flex justify-center pointer-events-none">
          <div className="text-on-surface-variant font-label-md text-[10px] uppercase tracking-widest opacity-40">
            {kids ? "Ceriavite Client Portal" : "Aksaraa Client Portal"}
          </div>
        </div>
      </div>
    </>
  )
}
