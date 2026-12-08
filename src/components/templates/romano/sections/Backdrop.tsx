import type { CSSProperties } from "react"

interface BackdropProps {
  /** Couple photograph for the fixed left pane (desktop ≥451px). */
  photo: string
  /** Texture behind the 450px content column. */
  texture: string
}

// The reference keeps a full-viewport fixed backdrop: the couple's photograph on
// the left, a marbled-red panel on the right, while the 450px column scrolls
// over it. The `<aside>` is `position: fixed` in the vendored CSS.
export default function Backdrop({ photo, texture }: BackdropProps) {
  const side: CSSProperties = photo
    ? { backgroundImage: `url("${photo}")`, backgroundSize: "cover", backgroundPosition: "center center" }
    : {}
  const main: CSSProperties = texture
    ? { backgroundImage: `url("${texture}")`, backgroundSize: "cover", backgroundPosition: "center center" }
    : {}
  return (
    <section className="elementor-section elementor-top-section elementor-element elementor-element-323bbb81 elementor-section-full_width elementor-section-height-min-height elementor-section-items-stretch aside wdp-sticky-section-positon--top elementor-section-height-default">
      <div className="elementor-container elementor-column-gap-default">
        <div
          className="elementor-column elementor-col-50 elementor-top-column elementor-element elementor-element-471a6f0d side-col"
          style={side}
        >
          <div className="elementor-widget-wrap elementor-element-populated">
            <div className="elementor-background-overlay"></div>
            <div className="elementor-element elementor-element-3512c8a6 elementor-widget elementor-widget-spacer">
              <div className="elementor-widget-container">
                <div className="elementor-spacer">
                  <div className="elementor-spacer-inner"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div
          className="elementor-column elementor-col-50 elementor-top-column elementor-element elementor-element-34d37eea main-col"
          style={main}
        >
          <div className="elementor-widget-wrap elementor-element-populated">
            <section
              className="elementor-section elementor-inner-section elementor-element elementor-element-14b88d7f elementor-section-height-min-height elementor-section-boxed elementor-section-height-default"
              id="section_part"
            >
              <div className="elementor-container elementor-column-gap-default">
                <div className="elementor-column elementor-col-100 elementor-inner-column elementor-element elementor-element-1e097f1b">
                  <div className="elementor-widget-wrap elementor-element-populated"></div>
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>
    </section>
  )
}
