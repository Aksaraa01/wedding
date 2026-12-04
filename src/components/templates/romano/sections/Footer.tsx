interface FooterProps {
  couple: string
  /** "Wedding by Aksaraa" — kept as chrome, not couple copy. */
  cta: string
}

// Romano — the reference's footer keeps its marbled-red band; the studio credit
// and social row are replaced by the Aksaraa badge every in-house template ships.
export default function Footer({ couple, cta }: FooterProps) {
  return (
    <section className="elementor-section elementor-inner-section elementor-element elementor-element-2c9ea0e8 elementor-section-content-middle elementor-section-boxed elementor-section-height-default elementor-section-height-default">
      <div className="elementor-container elementor-column-gap-default">
        <div className="elementor-column elementor-col-100 elementor-inner-column elementor-element elementor-element-30dc7476">
          <div className="elementor-widget-wrap elementor-element-populated">
            <div className="elementor-background-overlay"></div>
            <footer className="romano-footer">
              <a
                className="romano-footer-badge"
                href="https://aksaraa.com"
                target="_blank"
                rel="noopener noreferrer"
              >
                <span className="romano-footer-badge__disc">
                  <img src="/templates/romano/aksaraa-logo.jpg" alt="" draggable={false} />
                </span>
                <span className="romano-footer-badge__cta">{cta}</span>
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
