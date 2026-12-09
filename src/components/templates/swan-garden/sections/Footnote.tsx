"use client"

import { Backdrop } from "../Ornaments"
import { footnote0, footnote1 } from "../ornamentData"
import { ASSETS } from "@/lib/assets"
import { AKSARAA_WA_NUMBER } from "@/lib/contact"
import type { TemplateBrand } from "@/types/template"

type Props = {
  coupleLabel: string
  kicker: string
  hashtag: string
  brand?: TemplateBrand
}

export default function Footnote({ coupleLabel, kicker, hashtag, brand }: Props) {
  const names = coupleLabel.split(" & ")
  return (
    <section className="footnote-wrap" data-section-order="footnote">
      <Backdrop items={footnote0} />
      <div className="footnote">
        <div className="orn-wrapper" />
        <div className="content">
          <p className="top-text">{kicker}</p>
          <h2 className="footnote-title">
            {names.map((n, i) => (
              <span key={i}>
                {n}
                {i < names.length - 1 ? (
                  <>
                    <br />
                    {"&"}
                    <br />
                  </>
                ) : null}
              </span>
            ))}
          </h2>
          {hashtag ? <p className="bottom-text">{hashtag}</p> : null}
        </div>
      </div>
      <Backdrop items={footnote1} />
      <div className="sw-footer">
        <a
          className="tpl-footer__link"
          href={`https://wa.me/${(brand?.whatsapp || AKSARAA_WA_NUMBER)}`}
          target="_blank"
          rel="noreferrer"
        >
          <span className="tpl-footer__badge">
            <img className="tpl-footer__logo" src={brand ? (brand.logo_url || "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='1' height='1'/%3E") : ASSETS.galeriEnvelope.aksaraaLogo} alt={brand?.name || "Aksaraa"} loading="lazy" />
          </span>
          <span className="tpl-footer__cta">{brand ? `Wedding by ${brand.name}` : "Wedding by Aksaraa"}</span>
        </a>
      </div>
    </section>
  )
}
