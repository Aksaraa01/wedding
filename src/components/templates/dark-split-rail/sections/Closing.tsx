"use client"

import { AKSARAA_WA_NUMBER } from "@/lib/contact"
import type { TemplateBrand } from "@/types/template"
import { ASSETS } from "@/lib/assets"
import { normalizeLanguage, t } from "@/lib/i18n"
import { FONT_BODY, FONT_DISPLAY } from "../fonts"
import Section from "../Section"
import Slideshow from "../Slideshow"
import { brandWhatsapp } from "@/lib/brandContact"

type Props = {
  photos: string[]
  coupleLabel: string
  language?: string
  message?: string
  title?: string
  brand?: TemplateBrand
}

export default function Closing({ photos, coupleLabel, language, message, title, brand }: Props) {
  const lang = normalizeLanguage(language)
  const closingMessage = (message || "").trim() ||
    (lang === "en" ? "It is our joy and honor to have you join us and give your blessing on our special day." : "Merupakan suatu kebahagiaan dan kehormatan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir untuk memberikan doa restu kepada kami.")
  const waHref = `https://wa.me/${brandWhatsapp({ brand })}?text=${encodeURIComponent(
    lang === "en" ? `Hello ${brand?.name || brand?.name || "Aksaraa Wedding"}, I'm interested in creating a digital invitation` : `Halo ${brand?.name || "Aksaraa Wedding"}, saya tertarik membuat undangan digital`
  )}`

  return (
    <Section id="closing" className="bg-black/[0.06]" reveal={false}>
      {photos.length > 0 && (
        <Slideshow images={photos} className="h-[46vh] w-full" overlayClassName="bg-black/45">
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-[20px] uppercase text-white" style={{ ...FONT_DISPLAY, letterSpacing: "3px" }}>
              {(title || "").trim() || t("thankYou", lang)}
            </span>
          </div>
        </Slideshow>
      )}

      <div className="pt-10 text-center text-white">
        <p className="mx-auto max-w-[340px] text-[13px] leading-relaxed whitespace-pre-line" style={{ ...FONT_BODY, color: "rgba(255,255,255,0.85)" }}>
          {closingMessage}
        </p>
        <p className="mt-6 text-[20px]" style={{ ...FONT_DISPLAY, letterSpacing: "1.5px" }}>
          {coupleLabel}
        </p>

        <a
          href={waHref}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={lang === "en" ? `Contact ${brand?.name || "Aksaraa Wedding"} via WhatsApp` : `Hubungi ${brand?.name || "Aksaraa Wedding"} via WhatsApp`}
          className="group mt-10 inline-flex flex-col items-center gap-3"
        >
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-white/95 p-2 shadow-lg transition-transform duration-300 group-hover:scale-105">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={brand ? (brand.logo_url || "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='1' height='1'/%3E") : ASSETS.galeriEnvelope.aksaraaLogo}
              alt={brand?.name || "Aksaraa Wedding"}
              draggable={false}
              className="h-full w-full object-contain"
            />
          </span>
          <span className="text-[10px] uppercase text-white/60 transition-colors duration-300 group-hover:text-white/90" style={{ letterSpacing: "0.3em" }}>
            {brand ? `Wedding by ${brand.name}` : "Wedding by Aksaraa"}
          </span>
        </a>

        <p className="mt-8 text-[11px] text-white/45" style={FONT_BODY}>
          © {new Date().getFullYear()} {coupleLabel}. All rights reserved.
        </p>
      </div>
    </Section>
  )
}
