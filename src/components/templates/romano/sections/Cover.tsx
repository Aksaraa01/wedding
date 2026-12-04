import type { CSSProperties } from "react"

interface CoverProps {
  kicker: string
  couple: string
  dear: string
  guest: string
  openLabel: string
  coverUrl: string
  onOpen: () => void
}

// Romano — the reference's gate. The photo is the inner section's background
// (Elementor injects it inline; we pass the couple's cover slot).
export default function Cover({ kicker, couple, dear, guest, openLabel, coverUrl, onOpen }: CoverProps) {
  const bg: CSSProperties = coverUrl
    ? { backgroundImage: `url("${coverUrl}")`, backgroundSize: "cover", backgroundPosition: "center center" }
    : {}
  return (
    <section
      className="elementor-section elementor-top-section elementor-element elementor-element-a1cf23d elementor-section-full_width elementor-section-height-min-height elementor-section-content-middle cvr elementor-section-height-default elementor-section-items-middle"
      id="cvr"
    >
      <div className="elementor-background-overlay"></div>
      <div className="elementor-container elementor-column-gap-no">
        <div className="elementor-column elementor-col-100 elementor-top-column elementor-element elementor-element-543f7363">
          <div className="elementor-widget-wrap elementor-element-populated">
            <section
              className="elementor-section elementor-inner-section elementor-element elementor-element-ad20eac elementor-section-full_width elementor-section-height-min-height elementor-section-content-middle elementor-section-height-default"
              id="cover_part"
              style={bg}
            >
              <div className="elementor-background-overlay"></div>
              <div className="elementor-container elementor-column-gap-no">
                <div className="elementor-column elementor-col-100 elementor-inner-column elementor-element elementor-element-172977b6">
                  <div className="elementor-widget-wrap elementor-element-populated">
                    <div className="elementor-element elementor-element-6e225c52 elementor-widget elementor-widget-spacer">
                      <div className="elementor-widget-container">
                        <div className="elementor-spacer">
                          <div className="elementor-spacer-inner"></div>
                        </div>
                      </div>
                    </div>
                    <div className="elementor-element elementor-element-2f9bfa79 elementor-widget elementor-widget-heading">
                      <div className="elementor-widget-container">
                        <h2 className="elementor-heading-title elementor-size-default">{kicker}</h2>
                      </div>
                    </div>
                    <div className="elementor-element elementor-element-7cee7635 elementor-widget elementor-widget-heading">
                      <div className="elementor-widget-container">
                        <h2 className="elementor-heading-title elementor-size-default">{couple}</h2>
                      </div>
                    </div>
                    <div className="elementor-element elementor-element-7755d375 elementor-widget elementor-widget-spacer">
                      <div className="elementor-widget-container">
                        <div className="elementor-spacer">
                          <div className="elementor-spacer-inner"></div>
                        </div>
                      </div>
                    </div>
                    <div className="elementor-element elementor-element-8bfcf32 elementor-widget elementor-widget-heading">
                      <div className="elementor-widget-container">
                        <h2 className="elementor-heading-title elementor-size-default">{dear}</h2>
                      </div>
                    </div>
                    <div className="elementor-element elementor-element-e2a6eb6 elementor-widget elementor-widget-heading">
                      <div className="elementor-widget-container">
                        <h2 className="elementor-heading-title elementor-size-default">{guest}</h2>
                      </div>
                    </div>
                    <div
                      className="elementor-element elementor-element-5c7da7bb elementor-align-center btn_op elementor-widget elementor-widget-button"
                      id="btn_op"
                    >
                      <div className="elementor-widget-container">
                        <div className="elementor-button-wrapper">
                          <button
                            type="button"
                            className="elementor-button elementor-size-sm elementor-animation-grow"
                            onClick={onOpen}
                          >
                            <span className="elementor-button-content-wrapper">
                              <span className="elementor-button-text">{openLabel}</span>
                            </span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>
    </section>
  )
}
