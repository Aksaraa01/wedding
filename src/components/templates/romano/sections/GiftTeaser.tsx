interface GiftTeaserProps {
  title: string
  intro: string
  buttonLabel: string
  onOpen: () => void
}

export default function GiftTeaser({ title, intro, buttonLabel, onOpen }: GiftTeaserProps) {
  return (
    <section className="elementor-section elementor-inner-section elementor-element elementor-element-4dba9a83 elementor-section-boxed elementor-section-height-default elementor-section-height-default">
      <div className="elementor-container elementor-column-gap-default">
        <div className="elementor-column elementor-col-100 elementor-inner-column elementor-element elementor-element-25274896">
          <div className="elementor-widget-wrap elementor-element-populated">
            <div className="elementor-background-overlay"></div>

            <div className="elementor-element elementor-element-42ff1e2d elementor-absolute animated-slow elementor-invisible elementor-widget elementor-widget-image" data-anim="fadeInUp">
              <div className="elementor-widget-container">
                <img className="attachment-large size-large wp-image-144206" width="713" height="213" src="/templates/romano/rome-60.webp" alt="" />

              </div>

            </div>

            <section className="elementor-section elementor-inner-section elementor-element elementor-element-5a761796 elementor-section-boxed elementor-section-height-default elementor-section-height-default">
              <div className="elementor-container elementor-column-gap-default">
                <div className="elementor-column elementor-col-100 elementor-inner-column elementor-element elementor-element-4512c57a">
                  <div className="elementor-widget-wrap elementor-element-populated">
                    <div className="elementor-element elementor-element-1da1d683 elementor-absolute animated-slow elementor-invisible elementor-widget elementor-widget-image" data-anim="zoomIn" data-delay="600">
                      <div className="elementor-widget-container">
                        <img className="attachment-large size-large wp-image-144205" width="752" height="664" src="/templates/romano/rome-59.webp" alt="" />

                      </div>

                    </div>

                    <div className="elementor-element elementor-element-11023a00 elementor-absolute animated-slow elementor-invisible elementor-widget elementor-widget-image" data-anim="fadeInRight" data-delay="600">
                      <div className="elementor-widget-container">
                        <img className="attachment-large size-large wp-image-144204" width="371" height="1024" src="/templates/romano/rome-42-rev.webp" alt="" />

                      </div>

                    </div>

                    <div className="elementor-element elementor-element-6c0deef9 elementor-absolute animated-slow e-transform swing-slow-left elementor-invisible elementor-widget elementor-widget-image" data-anim="fadeInRight" data-delay="300">
                      <div className="elementor-widget-container">
                        <img className="attachment-large size-large wp-image-138169" width="237" height="239" src="/templates/romano/rome-10.webp" alt="" />

                      </div>

                    </div>

                    <div className="elementor-element elementor-element-339bf3e1 elementor-absolute animated-slow e-transform swing-slow-left elementor-invisible elementor-widget elementor-widget-image" data-anim="fadeInRight">
                      <div className="elementor-widget-container">
                        <img className="attachment-large size-large wp-image-138164" width="184" height="222" src="/templates/romano/rome-5.webp" alt="" />

                      </div>

                    </div>

                    <section className="elementor-section elementor-inner-section elementor-element elementor-element-d5163b3 elementor-section-boxed elementor-section-height-default elementor-section-height-default">
                      <div className="elementor-container elementor-column-gap-default">
                        <div className="elementor-column elementor-col-100 elementor-inner-column elementor-element elementor-element-1530582d">
                          <div className="elementor-widget-wrap elementor-element-populated">
                            <div className="elementor-element elementor-element-36e9e241 animated-slow elementor-invisible elementor-widget elementor-widget-heading" data-anim="fadeInLeft">
                              <div className="elementor-widget-container">
                                <h2 className="elementor-heading-title elementor-size-default">{title}</h2>

                              </div>

                            </div>

                            <div className="elementor-element elementor-element-3d33c0c5 animated-slow elementor-invisible elementor-widget elementor-widget-text-editor" data-anim="fadeInLeft">
                              <div className="elementor-widget-container">
                                <p>{intro}</p>

                              </div>

                            </div>

                            <div className="elementor-element elementor-element-1bdfb344 elementor-align-left animated-slow gift-open elementor-invisible elementor-widget elementor-widget-button" data-anim="fadeInLeft">
                              <div className="elementor-widget-container">
                                <div className="elementor-button-wrapper">
                                  <button type="button" className="elementor-button elementor-size-sm elementor-animation-grow" onClick={onOpen}>
                                    <span className="elementor-button-content-wrapper">
                                      <span className="elementor-button-icon">
                                        <svg className="e-font-icon-svg e-fas-gift" viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg">
                                          <path d="M32 448c0 17.7 14.3 32 32 32h160V320H32v128zm256 32h160c17.7 0 32-14.3 32-32V320H288v160zm192-320h-42.1c6.2-12.1 10.1-25.5 10.1-40 0-48.5-39.5-88-88-88-41.6 0-68.5 21.3-103 68.3-34.5-47-61.4-68.3-103-68.3-48.5 0-88 39.5-88 88 0 14.5 3.8 27.9 10.1 40H32c-17.7 0-32 14.3-32 32v80c0 8.8 7.2 16 16 16h480c8.8 0 16-7.2 16-16v-80c0-17.7-14.3-32-32-32zm-326.1 0c-22.1 0-40-17.9-40-40s17.9-40 40-40c19.9 0 34.6 3.3 86.1 80h-86.1zm206.1 0h-86.1c51.4-76.5 65.7-80 86.1-80 22.1 0 40 17.9 40 40s-17.9 40-40 40z"></path>

                                        </svg>

                                      </span>

                                      <span className="elementor-button-text">{buttonLabel}</span>

                                    </span>

                                  </button>

                                </div>

                              </div>

                            </div>

                            <div className="elementor-element elementor-element-3e8231f2 elementor-widget elementor-widget-spacer">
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
