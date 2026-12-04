interface LivestreamProps {
  title: string
  intro: string
  buttonLabel: string
  url: string
}

export default function Livestream({ title, intro, buttonLabel, url }: LivestreamProps) {
  return (
    <section className="elementor-section elementor-inner-section elementor-element elementor-element-6326d4b6 elementor-section-boxed elementor-section-height-default elementor-section-height-default">
      <div className="elementor-container elementor-column-gap-default">
        <div className="elementor-column elementor-col-100 elementor-inner-column elementor-element elementor-element-3c412ea6">
          <div className="elementor-widget-wrap elementor-element-populated">
            <div className="elementor-background-overlay"></div>

            <div className="elementor-element elementor-element-9102cc elementor-absolute animated-slow elementor-invisible elementor-widget elementor-widget-image" data-anim="fadeInUp">
              <div className="elementor-widget-container">
                <img className="attachment-large size-large wp-image-144206" width="713" height="213" src="/templates/romano/rome-60.webp" alt="" />

              </div>

            </div>

            <section className="elementor-section elementor-inner-section elementor-element elementor-element-1108fdea elementor-section-boxed elementor-section-height-default elementor-section-height-default">
              <div className="elementor-container elementor-column-gap-default">
                <div className="elementor-column elementor-col-100 elementor-inner-column elementor-element elementor-element-142a9cf2">
                  <div className="elementor-widget-wrap elementor-element-populated">
                    <div className="elementor-element elementor-element-6d590712 elementor-absolute animated-slow e-transform elementor-invisible elementor-widget elementor-widget-image" data-anim="zoomIn" data-delay="600">
                      <div className="elementor-widget-container">
                        <img className="attachment-large size-large wp-image-144205" width="752" height="664" src="/templates/romano/rome-59.webp" alt="" />

                      </div>

                    </div>

                    <div className="elementor-element elementor-element-278d6239 elementor-absolute animated-slow e-transform elementor-invisible elementor-widget elementor-widget-image" data-anim="fadeInLeft" data-delay="600">
                      <div className="elementor-widget-container">
                        <img className="attachment-large size-large wp-image-144204" width="371" height="1024" src="/templates/romano/rome-42-rev.webp" alt="" />

                      </div>

                    </div>

                    <div className="elementor-element elementor-element-30b0b5f7 elementor-absolute animated-slow swing-slow-left elementor-invisible elementor-widget elementor-widget-image" data-anim="fadeInLeft" data-delay="300">
                      <div className="elementor-widget-container">
                        <img className="attachment-large size-large wp-image-138169" width="237" height="239" src="/templates/romano/rome-10.webp" alt="" />

                      </div>

                    </div>

                    <div className="elementor-element elementor-element-4704048d elementor-absolute animated-slow swing-slow-left elementor-invisible elementor-widget elementor-widget-image" data-anim="fadeInLeft">
                      <div className="elementor-widget-container">
                        <img className="attachment-large size-large wp-image-138164" width="184" height="222" src="/templates/romano/rome-5.webp" alt="" />

                      </div>

                    </div>

                    <section className="elementor-section elementor-inner-section elementor-element elementor-element-ee356ce elementor-section-boxed elementor-section-height-default elementor-section-height-default">
                      <div className="elementor-container elementor-column-gap-default">
                        <div className="elementor-column elementor-col-100 elementor-inner-column elementor-element elementor-element-370ed8fd">
                          <div className="elementor-widget-wrap elementor-element-populated">
                            <div className="elementor-element elementor-element-6c6d5aaf animated-slow elementor-invisible elementor-widget elementor-widget-heading" data-anim="fadeInRight">
                              <div className="elementor-widget-container">
                                <h2 className="elementor-heading-title elementor-size-default">{title}</h2>

                              </div>

                            </div>

                            <div className="elementor-element elementor-element-68398e82 animated-slow elementor-invisible elementor-widget elementor-widget-text-editor" data-anim="fadeInRight">
                              <div className="elementor-widget-container">
                                <p>{intro}</p>

                              </div>

                            </div>

                            <div className="elementor-element elementor-element-5b84d5ce elementor-align-right animated-slow elementor-invisible elementor-widget elementor-widget-button" data-anim="fadeInRight">
                              <div className="elementor-widget-container">
                                <div className="elementor-button-wrapper">
                                  <a className="elementor-button elementor-button-link elementor-size-sm elementor-animation-grow" href={url} target="_blank" rel="noopener noreferrer">
                                    <span className="elementor-button-content-wrapper">
                                      <span className="elementor-button-icon">
                                        <svg className="e-font-icon-svg e-fas-video" viewBox="0 0 576 512" xmlns="http://www.w3.org/2000/svg">
                                          <path d="M336.2 64H47.8C21.4 64 0 85.4 0 111.8v288.4C0 426.6 21.4 448 47.8 448h288.4c26.4 0 47.8-21.4 47.8-47.8V111.8c0-26.4-21.4-47.8-47.8-47.8zm189.4 37.7L416 177.3v157.4l109.6 75.5c21.2 14.6 50.4-.3 50.4-25.8V127.5c0-25.4-29.1-40.4-50.4-25.8z"></path>

                                        </svg>

                                      </span>

                                      <span className="elementor-button-text">{buttonLabel}</span>

                                    </span>

                                  </a>

                                </div>

                              </div>

                            </div>

                            <div className="elementor-element elementor-element-7dc5a675 elementor-widget elementor-widget-spacer">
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
