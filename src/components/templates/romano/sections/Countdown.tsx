interface CountdownProps {
  title: string
  cells: { value: string; label: string }[]
  calendarUrl: string
  saveLabel: string
}

export default function Countdown({ title, cells, calendarUrl, saveLabel }: CountdownProps) {
  return (
    <section className="elementor-section elementor-inner-section elementor-element elementor-element-50b3d536 elementor-section-boxed elementor-section-height-default elementor-section-height-default">
      <div className="elementor-container elementor-column-gap-default">
        <div className="elementor-column elementor-col-100 elementor-inner-column elementor-element elementor-element-1ddff072">
          <div className="elementor-widget-wrap elementor-element-populated">
            <div className="elementor-element elementor-element-12b81ca9 elementor-absolute animated-slow elementor-invisible elementor-widget elementor-widget-image" data-anim="fadeInUp">
              <div className="elementor-widget-container">
                <img className="attachment-full size-full wp-image-141693" width="1080" height="185" src="/templates/romano/rome-47.webp" alt="" />

              </div>

            </div>

            <section className="elementor-section elementor-inner-section elementor-element elementor-element-663bd7f4 elementor-section-boxed elementor-section-height-default elementor-section-height-default">
              <div className="elementor-container elementor-column-gap-default">
                <div className="elementor-column elementor-col-100 elementor-inner-column elementor-element elementor-element-408caeeb">
                  <div className="elementor-widget-wrap elementor-element-populated">
                    <div className="elementor-background-overlay"></div>

                    <section className="elementor-section elementor-inner-section elementor-element elementor-element-70abe2a6 elementor-section-boxed elementor-section-height-default elementor-section-height-default">
                      <div className="elementor-container elementor-column-gap-default">
                        <div className="elementor-column elementor-col-100 elementor-inner-column elementor-element elementor-element-32e540ae">
                          <div className="elementor-widget-wrap elementor-element-populated">
                            <div className="elementor-element elementor-element-136e6553 elementor-widget elementor-widget-image">
                              <div className="elementor-widget-container">
                                <img className="attachment-large size-large wp-image-142621" width="799" height="300" src="/templates/romano/rome-49-a.webp" alt="" />

                              </div>

                            </div>

                          </div>

                        </div>

                      </div>

                    </section>

                    <section className="elementor-section elementor-inner-section elementor-element elementor-element-176520b1 elementor-section-boxed elementor-section-height-default elementor-section-height-default">
                      <div className="elementor-container elementor-column-gap-default">
                        <div className="elementor-column elementor-col-100 elementor-inner-column elementor-element elementor-element-38383b7f">
                          <div className="elementor-widget-wrap elementor-element-populated">
                            <div className="elementor-element elementor-element-13d79af0 animated-slow elementor-invisible elementor-widget elementor-widget-heading" data-anim="zoomIn">
                              <div className="elementor-widget-container">
                                <h2 className="elementor-heading-title elementor-size-default">{title}</h2>

                              </div>

                            </div>

                            <div className="elementor-element elementor-element-14ec4361 animated-slow elementor-invisible elementor-widget elementor-widget-spread-countdown" data-anim="zoomIn">
                              <div className="elementor-widget-container">
                                <div className="spread-countdown-wrapper" id="spread-countdown-14ec4361">
                                  <div className="spread-countdown-container">
                                    {cells.map((cell) => (
                                      <div className="spread-countdown-item" key={cell.label}>
                                        <span className="spread-digit">{cell.value}</span>
                                        <span className="spread-label">{cell.label}</span>
                                      </div>
                                    ))}
                                  </div>

                                </div>

                              </div>

                            </div>

                            <div className="elementor-element elementor-element-49c40f89 elementor-align-center animated-slow elementor-invisible elementor-widget elementor-widget-button" data-anim="fadeInUp">
                              <div className="elementor-widget-container">
                                <div className="elementor-button-wrapper">
                                  <a className="elementor-button elementor-button-link elementor-size-sm elementor-animation-grow" href={calendarUrl} target="_blank">
                                    <span className="elementor-button-content-wrapper">
                                      <span className="elementor-button-icon">
                                        <svg className="e-font-icon-svg e-fas-calendar-alt" viewBox="0 0 448 512" xmlns="http://www.w3.org/2000/svg">
                                          <path d="M0 464c0 26.5 21.5 48 48 48h352c26.5 0 48-21.5 48-48V192H0v272zm320-196c0-6.6 5.4-12 12-12h40c6.6 0 12 5.4 12 12v40c0 6.6-5.4 12-12 12h-40c-6.6 0-12-5.4-12-12v-40zm0 128c0-6.6 5.4-12 12-12h40c6.6 0 12 5.4 12 12v40c0 6.6-5.4 12-12 12h-40c-6.6 0-12-5.4-12-12v-40zM192 268c0-6.6 5.4-12 12-12h40c6.6 0 12 5.4 12 12v40c0 6.6-5.4 12-12 12h-40c-6.6 0-12-5.4-12-12v-40zm0 128c0-6.6 5.4-12 12-12h40c6.6 0 12 5.4 12 12v40c0 6.6-5.4 12-12 12h-40c-6.6 0-12-5.4-12-12v-40zM64 268c0-6.6 5.4-12 12-12h40c6.6 0 12 5.4 12 12v40c0 6.6-5.4 12-12 12H76c-6.6 0-12-5.4-12-12v-40zm0 128c0-6.6 5.4-12 12-12h40c6.6 0 12 5.4 12 12v40c0 6.6-5.4 12-12 12H76c-6.6 0-12-5.4-12-12v-40zM400 64h-48V16c0-8.8-7.2-16-16-16h-32c-8.8 0-16 7.2-16 16v48H160V16c0-8.8-7.2-16-16-16h-32c-8.8 0-16 7.2-16 16v48H48C21.5 64 0 85.5 0 112v48h448v-48c0-26.5-21.5-48-48-48z"></path>

                                        </svg>

                                      </span>

                                      <span className="elementor-button-text">{saveLabel}</span>

                                    </span>

                                  </a>

                                </div>

                              </div>

                            </div>

                          </div>

                        </div>

                      </div>

                    </section>

                    <section className="elementor-section elementor-inner-section elementor-element elementor-element-78522f9d elementor-section-boxed elementor-section-height-default elementor-section-height-default">
                      <div className="elementor-container elementor-column-gap-default">
                        <div className="elementor-column elementor-col-100 elementor-inner-column elementor-element elementor-element-5b5ab1ad">
                          <div className="elementor-widget-wrap elementor-element-populated">
                            <div className="elementor-element elementor-element-4f2f2df elementor-widget elementor-widget-image">
                              <div className="elementor-widget-container">
                                <img className="attachment-large size-large wp-image-142623" width="799" height="302" src="/templates/romano/rome-49-c.webp" alt="" />

                              </div>

                            </div>

                          </div>

                        </div>

                      </div>

                    </section>

                    <div className="elementor-element elementor-element-4d56f772 elementor-absolute animated-slow swing-slow-left e-transform e-transform elementor-invisible elementor-widget elementor-widget-image" data-anim="zoomIn" data-delay="1000">
                      <div className="elementor-widget-container">
                        <img className="attachment-full size-full wp-image-138336" width="146" height="199" src="/templates/romano/rome-20.webp" alt="" />

                      </div>

                    </div>

                    <div className="elementor-element elementor-element-5a7f3fd7 elementor-absolute animated-slow swing-slow-left e-transform elementor-invisible elementor-widget elementor-widget-image" data-anim="zoomIn" data-delay="1000">
                      <div className="elementor-widget-container">
                        <img className="attachment-full size-full wp-image-138336" width="146" height="199" src="/templates/romano/rome-20.webp" alt="" />

                      </div>

                    </div>

                    <div className="elementor-element elementor-element-57258e0f elementor-absolute animated-slow elementor-invisible elementor-widget elementor-widget-image" data-anim="zoomIn" data-delay="500">
                      <div className="elementor-widget-container">
                        <img className="attachment-full size-full wp-image-138170" width="137" height="186" src="/templates/romano/rome-11.webp" alt="" />

                      </div>

                    </div>

                    <div className="elementor-element elementor-element-76526d35 elementor-absolute animated-slow e-transform elementor-invisible elementor-widget elementor-widget-image" data-anim="zoomIn" data-delay="500">
                      <div className="elementor-widget-container">
                        <img className="attachment-full size-full wp-image-138170" width="137" height="186" src="/templates/romano/rome-11.webp" alt="" />

                      </div>

                    </div>

                    <div className="elementor-element elementor-element-430b0ae7 elementor-absolute animated-slow e-transform elementor-invisible elementor-widget elementor-widget-image" data-anim="zoomIn" data-delay="1900">
                      <div className="elementor-widget-container">
                        <img className="attachment-full size-full wp-image-138333" width="229" height="302" src="/templates/romano/rome-17.webp" alt="" />

                      </div>

                    </div>

                    <div className="elementor-element elementor-element-2d941172 elementor-absolute animated-slow e-transform elementor-invisible elementor-widget elementor-widget-image" data-anim="zoomIn" data-delay="1900">
                      <div className="elementor-widget-container">
                        <img className="attachment-full size-full wp-image-138333" width="229" height="302" src="/templates/romano/rome-17.webp" alt="" />

                      </div>

                    </div>

                    <div className="elementor-element elementor-element-7038c972 elementor-absolute animated-slow e-transform swing-slow-left elementor-invisible elementor-widget elementor-widget-image" data-anim="zoomIn" data-delay="2300">
                      <div className="elementor-widget-container">
                        <img className="attachment-full size-full wp-image-138168" width="176" height="171" src="/templates/romano/rome-9.webp" alt="" />

                      </div>

                    </div>

                    <div className="elementor-element elementor-element-680f4fbd elementor-absolute animated-slow e-transform swing-slow-left elementor-invisible elementor-widget elementor-widget-image" data-anim="zoomIn" data-delay="2300">
                      <div className="elementor-widget-container">
                        <img className="attachment-full size-full wp-image-139527" width="164" height="218" src="/templates/romano/rome-30.webp" alt="" />

                      </div>

                    </div>

                    <div className="elementor-element elementor-element-52f5ba8b elementor-absolute animated-slow e-transform elementor-invisible elementor-widget elementor-widget-image" data-anim="zoomIn" data-delay="2800">
                      <div className="elementor-widget-container">
                        <img className="attachment-full size-full wp-image-139529" width="201" height="273" src="/templates/romano/rome-32.webp" alt="" />

                      </div>

                    </div>

                    <div className="elementor-element elementor-element-2aa0136f elementor-absolute animated-slow e-transform elementor-invisible elementor-widget elementor-widget-image" data-anim="zoomIn" data-delay="2800">
                      <div className="elementor-widget-container">
                        <img className="attachment-full size-full wp-image-139529" width="201" height="273" src="/templates/romano/rome-32.webp" alt="" />

                      </div>

                    </div>

                    <div className="elementor-element elementor-element-6603779d elementor-absolute animated-slow e-transform e-transform elementor-invisible elementor-widget elementor-widget-image" data-anim="fadeInLeft" data-delay="500">
                      <div className="elementor-widget-container">
                        <img className="attachment-full size-full wp-image-138161" width="753" height="707" src="/templates/romano/rome-2.webp" alt="" />

                      </div>

                    </div>

                    <div className="elementor-element elementor-element-e6da4d0 elementor-absolute animated-slow e-transform elementor-invisible elementor-widget elementor-widget-image" data-anim="fadeInRight" data-delay="500">
                      <div className="elementor-widget-container">
                        <img className="attachment-full size-full wp-image-138161" width="753" height="707" src="/templates/romano/rome-2.webp" alt="" />

                      </div>

                    </div>

                    <div className="elementor-element elementor-element-38c9997f elementor-absolute animated-slow elementor-invisible elementor-widget elementor-widget-image" data-anim="zoomIn" data-delay="2500">
                      <div className="elementor-widget-container">
                        <img className="attachment-full size-full wp-image-139526" width="187" height="170" src="/templates/romano/rome-29.webp" alt="" />

                      </div>

                    </div>

                    <div className="elementor-element elementor-element-79b541a9 elementor-absolute animated-slow e-transform elementor-invisible elementor-widget elementor-widget-image" data-anim="zoomIn" data-delay="2800">
                      <div className="elementor-widget-container">
                        <img className="attachment-full size-full wp-image-139530" width="263" height="298" src="/templates/romano/rome-33.webp" alt="" />

                      </div>

                    </div>

                    <div className="elementor-element elementor-element-1636317e elementor-absolute animated-slow e-transform elementor-invisible elementor-widget elementor-widget-image" data-anim="zoomIn" data-delay="3200">
                      <div className="elementor-widget-container">
                        <img className="attachment-full size-full wp-image-139528" width="225" height="218" src="/templates/romano/rome-31.webp" alt="" />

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
