import EventFrame from "./EventFrame"

interface EventProps {
  name: string
  date: string
  time: string
  venue: string
  address: string
  mapsUrl?: string
  mapLabel: string
}

// Romano — one event card inside the shared gilded frame.
export default function Event({ name, date, time, venue, address, mapsUrl, mapLabel }: EventProps) {
  return (
    <EventFrame>
      <section className="elementor-section elementor-inner-section elementor-element elementor-element-46d6c5f0 elementor-section-boxed elementor-section-height-default elementor-section-height-default">
        <div className="elementor-container elementor-column-gap-default">
          <div className="elementor-column elementor-col-100 elementor-inner-column elementor-element elementor-element-70892a79">
            <div className="elementor-widget-wrap elementor-element-populated">
              <div
                className="elementor-element elementor-element-4602d8d3 elementor-invisible elementor-widget elementor-widget-text-editor"
                data-anim="zoomIn"
              >
                <div className="elementor-widget-container">
                  <p>{name}</p>
                </div>
              </div>
              <div
                className="elementor-element elementor-element-2a95a521 animated-slow elementor-widget-divider--view-line elementor-invisible elementor-widget elementor-widget-divider"
                data-anim="zoomIn"
              >
                <div className="elementor-widget-container">
                  <div className="elementor-divider">
                    <span className="elementor-divider-separator"></span>
                  </div>
                </div>
              </div>
              <div
                className="elementor-element elementor-element-2feb65ee elementor-invisible elementor-widget elementor-widget-text-editor"
                data-anim="fadeInUp"
              >
                <div className="elementor-widget-container">
                  <p>{date}</p>
                </div>
              </div>
              {time ? (
                <div
                  className="elementor-element elementor-element-5e5fabe2 elementor-invisible elementor-widget elementor-widget-text-editor"
                  data-anim="fadeInUp"
                >
                  <div className="elementor-widget-container">
                    <p>{time}</p>
                  </div>
                </div>
              ) : null}
              <div
                className="elementor-element elementor-element-65bde6e5 elementor-widget-divider--view-line_icon elementor-view-default elementor-widget-divider--element-align-center elementor-invisible elementor-widget elementor-widget-divider"
                data-anim="zoomIn"
              >
                <div className="elementor-widget-container">
                  <div className="elementor-divider">
                    <span className="elementor-divider-separator">
                      <div className="elementor-icon elementor-divider__element">
                        <svg
                          aria-hidden="true"
                          className="e-font-icon-svg e-fas-building"
                          viewBox="0 0 448 512"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <path d="M436 480h-20V24c0-13.255-10.745-24-24-24H56C42.745 0 32 10.745 32 24v456H12c-6.627 0-12 5.373-12 12v20h448v-20c0-6.627-5.373-12-12-12zM128 76c0-6.627 5.373-12 12-12h40c6.627 0 12 5.373 12 12v40c0 6.627-5.373 12-12 12h-40c-6.627 0-12-5.373-12-12V76zm0 96c0-6.627 5.373-12 12-12h40c6.627 0 12 5.373 12 12v40c0 6.627-5.373 12-12 12h-40c-6.627 0-12-5.373-12-12v-40zm52 148h-40c-6.627 0-12-5.373-12-12v-40c0-6.627 5.373-12 12-12h40c6.627 0 12 5.373 12 12v40c0 6.627-5.373 12-12 12zm76 160h-64v-84c0-6.627 5.373-12 12-12h40c6.627 0 12 5.373 12 12v84zm64-172c0 6.627-5.373 12-12 12h-40c-6.627 0-12-5.373-12-12v-40c0-6.627 5.373-12 12-12h40c6.627 0 12 5.373 12 12v40zm0-96c0 6.627-5.373 12-12 12h-40c-6.627 0-12-5.373-12-12v-40c0-6.627 5.373-12 12-12h40c6.627 0 12 5.373 12 12v40zm0-96c0 6.627-5.373 12-12 12h-40c-6.627 0-12-5.373-12-12V76c0-6.627 5.373-12 12-12h40c6.627 0 12 5.373 12 12v40z"></path>
                        </svg>
                      </div>
                    </span>
                  </div>
                </div>
              </div>
              <div
                className="elementor-element elementor-element-7af7dd11 animated-slow elementor-invisible elementor-widget elementor-widget-text-editor"
                data-anim="fadeInUp"
              >
                <div className="elementor-widget-container">
                  {venue ? <strong>{venue}</strong> : null}
                  {venue && address ? <br /> : null}
                  {address}
                </div>
              </div>
              {mapsUrl ? (
                <div
                  className="elementor-element elementor-element-24f0812a elementor-align-center animated-slow elementor-invisible elementor-widget elementor-widget-button"
                  data-anim="zoomIn"
                >
                  <div className="elementor-widget-container">
                    <div className="elementor-button-wrapper">
                      <a
                        className="elementor-button elementor-button-link elementor-size-sm elementor-animation-grow"
                        href={mapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <span className="elementor-button-content-wrapper">
                          <span className="elementor-button-icon">
                            <svg
                              aria-hidden="true"
                              className="e-font-icon-svg e-fas-map-marker-alt"
                              viewBox="0 0 384 512"
                              xmlns="http://www.w3.org/2000/svg"
                            >
                              <path d="M172.268 501.67C26.97 291.031 0 269.413 0 192 0 85.961 85.961 0 192 0s192 85.961 192 192c0 77.413-26.97 99.031-172.268 309.67-9.535 13.774-29.93 13.773-39.464 0zM192 272c44.183 0 80-35.817 80-80s-35.817-80-80-80-80 35.817-80 80 35.817 80 80 80z"></path>
                            </svg>
                          </span>
                          <span className="elementor-button-text">{mapLabel}</span>
                        </span>
                      </a>
                    </div>
                  </div>
                </div>
              ) : null}
              <div className="elementor-element elementor-element-14edf3b5 elementor-widget elementor-widget-spacer">
                <div className="elementor-widget-container">
                  <div className="elementor-spacer">
                    <div className="elementor-spacer-inner"></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </EventFrame>
  )
}
