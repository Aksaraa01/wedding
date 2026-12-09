import type { TemplateBrand } from "@/types/template"

interface FooterProps {
  couple: string
  /** Fallback chrome for direct Aksaraa customers. */
  cta: string
  brand?: TemplateBrand
}

// Romano — the reference's footer keeps its marbled-red band; the studio credit
// and social row are replaced by the Aksaraa badge every in-house template ships.
export default function Footer({ couple, cta, brand }: FooterProps) {
  return (
    <section className="elementor-section elementor-inner-section elementor-element elementor-element-2c9ea0e8 elementor-section-content-middle elementor-section-boxed elementor-section-height-default elementor-section-height-default">
      <div className="elementor-container elementor-column-gap-default">
        <div className="elementor-column elementor-col-100 elementor-inner-column elementor-element elementor-element-30dc7476">
          <div className="elementor-widget-wrap elementor-element-populated">
            <div className="elementor-background-overlay"></div>
            <footer className="romano-footer">
              <a
                className="romano-footer-badge"
                href={brand?.url || "https://aksaraa.com"}
                target="_blank"
                rel="noopener noreferrer"
              >
                <span className="romano-footer-badge__disc">
                  <img src={brand ? (brand.logo_url || "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='1' height='1'/%3E") : "/templates/romano/aksaraa-logo.jpg"} alt={brand?.name || ""} draggable={false} />
                </span>
                <span className="romano-footer-badge__cta">{brand ? `Wedding by ${brand.name}` : cta}</span>
              </a>
              <p className="romano-footer__copy">
                © {new Date().getFullYear()} {couple}
              </p>
            </footer>
          </div>
        </div>
      </div>
    </section>
  )
}
