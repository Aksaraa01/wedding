import type { ReactNode } from "react"

// Romano — every event card shares the same gilded frame (chandelier, gold
// rules, Roman ruins). The reference draws two of these; we reuse one frame for
// each session so 1, 2 or 5 events all look deliberate.
export default function EventFrame({ children }: { children: ReactNode }) {
  return (
    <section className="elementor-section elementor-inner-section elementor-element elementor-element-756a5342 elementor-section-boxed elementor-section-height-default elementor-section-height-default">
      <div className="elementor-container elementor-column-gap-default">
        <div className="elementor-column elementor-col-100 elementor-inner-column elementor-element elementor-element-4e6f8500">
          <div className="elementor-widget-wrap elementor-element-populated">
            <div className="elementor-background-overlay"></div>
            {children}
          </div>
        </div>
      </div>
    </section>
  )
}
