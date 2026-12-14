"use client"

import type { TemplateProps } from "@/types/template"
import { normalizeLanguage } from "@/lib/i18n"
import { ASSETS } from "@/lib/assets"
import { FONT_BODY, FONT_DISPLAY } from "../../shared/Skin"
import { CouplePhoto } from "./MainPage"

export default function ClosingPage({ profile, onWishOpenChange }: { profile: TemplateProps; onWishOpenChange: (open: boolean) => void }) {
  const lang = normalizeLanguage(profile.language)
  const tc = profile.template_content ?? {}
  const wishesOn = profile.wish_section_visible !== false
  const closingMessage = (tc.closing_message || "").trim() ||
    (lang === "en" ? "It is an honor and joy for us to have your presence and blessings on our special day." : "Merupakan suatu kehormatan dan kebahagiaan bagi kami atas kehadiran serta doa restu Bapak/Ibu/Saudara/i sekalian.")
  const wishesTitle = (tc.wishes_title || "").trim()
  const wishesIntro = (tc.wishes_intro || "").trim()
  return (
    <div className="flex-1 w-full max-w-[360px] mx-auto flex flex-col items-center justify-start text-center px-6 pt-12 pb-8">
      <div className="relative w-full max-w-[360px] flex flex-col items-center p-8 overflow-hidden">
        <div className="absolute inset-0 -z-10 pointer-events-none flex items-center justify-center overflow-visible">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={ASSETS.pastelDreamCathedral.brush} alt="" className="w-[115%] h-[115%] max-w-none object-cover mix-blend-screen opacity-50 drop-shadow-md" loading="lazy" style={{ maskImage: "radial-gradient(90% 80%, black 65%, transparent 100%)" }} />
        </div>
        <div className="relative z-10 flex flex-col items-center w-full px-4 py-2">
          <div className="mb-3 relative">
            <div className="w-28 h-36 rounded-t-full rounded-b-lg overflow-hidden border-2 border-[#8E6B3D]/60 shadow-lg relative bg-[#f7f4ee]">
              <CouplePhoto profile={profile} className="w-full h-full rounded-t-full rounded-b-lg" />
            </div>
            <div className="absolute -inset-1 rounded-t-full rounded-b-lg border border-[#d4af37]/30 pointer-events-none" />
          </div>
          <h1 className="italic text-[30px] leading-tight mb-1.5 drop-shadow-sm" style={{ ...FONT_DISPLAY, color: "#221a14" }}>
            {lang === "en" ? "Thank You & Blessings" : "Terima Kasih & Doa Restu"}
          </h1>
          <div className="flex items-center gap-2 mb-2 w-full max-w-[280px] justify-center">
            <span className="h-px w-6 bg-[#8E6B3D]/40" />
            <span className="text-[11px] italic leading-relaxed text-center whitespace-pre-line" style={{ ...FONT_DISPLAY, color: "#4A3427" }}>
              {closingMessage}
            </span>
            <span className="h-px w-6 bg-[#8E6B3D]/40" />
          </div>
          {wishesOn && (wishesTitle || wishesIntro) && (
            <div className="mb-3 flex w-full max-w-[280px] flex-col items-center gap-1.5">
              {wishesTitle && (
                <h2 className="italic text-[18px] leading-tight whitespace-pre-line" style={{ ...FONT_DISPLAY, color: "#221a14" }}>
                  {wishesTitle}
                </h2>
              )}
              {wishesIntro && (
                <p className="text-[11px] leading-relaxed text-center whitespace-pre-line" style={{ ...FONT_DISPLAY, color: "#4A3427" }}>
                  {wishesIntro}
                </p>
              )}
            </div>
          )}
          {wishesOn && (
            <button
              type="button"
              onClick={() => onWishOpenChange(true)}
              className="inline-flex items-center justify-center gap-2 px-6 py-2 rounded-full text-[#fffdfa] font-semibold text-[12px] tracking-wider shadow-md hover:brightness-110 active:scale-95 transition-all"
              style={{ ...FONT_BODY, background: "linear-gradient(135deg, #8E6B3D 0%, #b38f53 100%)" }}
            >
              <span className="material-symbols-outlined text-[16px]">forum</span>
              <span>{lang === "en" ? "Send Wishes & Prayers" : "Beri Doa & Ucapan"}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
