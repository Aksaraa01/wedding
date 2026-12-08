interface OpeningProps {
  title: string
  quote: string
  source?: string
  photo: string
}

export default function Opening({ title, quote, source, photo }: OpeningProps) {
  return (
    <section className="elementor-section elementor-inner-section elementor-element elementor-element-419f4dab elementor-section-boxed elementor-section-height-default elementor-section-height-default">
      <div className="elementor-container elementor-column-gap-default">
        <div className="elementor-column elementor-col-100 elementor-inner-column elementor-element elementor-element-20d360db">
          <div className="elementor-widget-wrap elementor-element-populated">
            <div className="elementor-background-overlay"></div>

            <div className="elementor-element elementor-element-c67678 elementor-absolute animated-slow elementor-invisible elementor-widget elementor-widget-image" data-anim="fadeInUp" data-delay="500">
              <div className="elementor-widget-container">
                <img className="attachment-large size-large wp-image-141437" width="800" height="442" src="/templates/romano/rome-44.webp" alt="" />

              </div>

            </div>

            <div className="elementor-element elementor-element-4c8013ec elementor-absolute animated-slow elementor-invisible elementor-widget elementor-widget-image" data-anim="fadeInUp">
              <div className="elementor-widget-container">
                <img className="attachment-large size-large wp-image-138171" width="594" height="429" src="/templates/romano/rome-12.webp" alt="" />

              </div>

            </div>

            <section className="elementor-section elementor-inner-section elementor-element elementor-element-570474d2 elementor-section-boxed elementor-section-height-default elementor-section-height-default">
              <div className="elementor-container elementor-column-gap-default">
                <div className="elementor-column elementor-col-100 elementor-inner-column elementor-element elementor-element-5c2d7e9e">
                  <div className="elementor-widget-wrap elementor-element-populated">
                    <div className="elementor-element elementor-element-766bf9ab elementor-absolute animated-slow swing-slow-left elementor-invisible elementor-widget elementor-widget-image" data-anim="fadeInUp" data-delay="1000">
                      <div className="elementor-widget-container">
                        <img className="attachment-large size-large wp-image-138162" width="800" height="780" src="/templates/romano/rome-3.webp" alt="" />

                      </div>

                    </div>

                    <div className="elementor-element elementor-element-2a8e7b40 elementor-absolute animated-slow swing-slow-left e-transform e-transform elementor-invisible elementor-widget elementor-widget-image" data-anim="fadeInUp" data-delay="1000">
                      <div className="elementor-widget-container">
                        <img className="attachment-large size-large wp-image-138162" width="800" height="780" src="/templates/romano/rome-3.webp" alt="" />

                      </div>

                    </div>

                    <div className="elementor-element elementor-element-5e26040d elementor-absolute animated-slow e-transform elementor-invisible elementor-widget elementor-widget-image" data-anim="fadeInUp" data-delay="1500">
                      <div className="elementor-widget-container">
                        <img className="attachment-large size-large wp-image-141536" width="713" height="1024" src="/templates/romano/rome-45.webp" alt="" />

                      </div>

                    </div>

                    <div className="elementor-element elementor-element-dfa2a22 elementor-absolute animated-slow e-transform elementor-invisible elementor-widget elementor-widget-image" data-anim="fadeInUp" data-delay="1800">
                      <div className="elementor-widget-container">
                        <img className="attachment-large size-large wp-image-141536" width="713" height="1024" src="/templates/romano/rome-45.webp" alt="" />

                      </div>

                    </div>

                    <div className="elementor-element elementor-element-b1f887c elementor-absolute animated-slow swing-slow-left elementor-invisible elementor-widget elementor-widget-image" data-anim="fadeInRight" data-delay="400">
                      <div className="elementor-widget-container">
                        <img className="attachment-large size-large wp-image-138160" width="378" height="533" src="/templates/romano/rome-1.webp" alt="" />

                      </div>

                    </div>

                    <div className="elementor-element elementor-element-4f0a495e elementor-absolute animated-slow e-transform swing-slow-left elementor-invisible elementor-widget elementor-widget-image" data-anim="fadeInLeft" data-delay="400">
                      <div className="elementor-widget-container">
                        <img className="attachment-large size-large wp-image-138160" width="378" height="533" src="/templates/romano/rome-1.webp" alt="" />

                      </div>

                    </div>

                    <section className="elementor-section elementor-inner-section elementor-element elementor-element-708506fd elementor-section-boxed elementor-section-height-default elementor-section-height-default">
                      <div className="elementor-container elementor-column-gap-default">
                        <div className="elementor-column elementor-col-100 elementor-inner-column elementor-element elementor-element-26b8fbca">
                          <div className="elementor-widget-wrap elementor-element-populated">
                            <div className="elementor-element elementor-element-4091d90e animated-slow scroll-zoom-effect elementor-invisible elementor-widget elementor-widget-heading" data-anim="zoomIn">
                              <div className="elementor-widget-container">
                                <h2 className="elementor-heading-title elementor-size-default">{title}</h2>

                              </div>

                            </div>

                            <div className="elementor-element elementor-element-3298ad62 animated-slow elementor-invisible elementor-widget elementor-widget-text-editor" data-anim="fadeInUp">
                              <div className="elementor-widget-container">
                                <div className="elementor-element elementor-element-d9b65a2 elementor-widget elementor-widget-text-editor animated fadeInUp">
                                  <div className="elementor-widget-container">
                                    <div className="elementor-element elementor-element-d9b65a2 elementor-widget elementor-widget-text-editor animated fadeInUp">
                                      <div className="elementor-widget-container">
                                        <p>{quote}{source ? <span className="romano-quote-source">{source}</span> : null}</p>

                                      </div>

                                    </div>

                                  </div>

                                </div>

                              </div>

                            </div>

                          </div>

                        </div>

                      </div>

                    </section>

                    <section className="elementor-section elementor-inner-section elementor-element elementor-element-1a95a512 elementor-section-boxed elementor-section-height-default elementor-section-height-default">
                      <div className="elementor-container elementor-column-gap-default">
                        <div className="elementor-column elementor-col-100 elementor-inner-column elementor-element elementor-element-5dc58074">
                          <div className="elementor-widget-wrap elementor-element-populated">
                            <div className="elementor-element elementor-element-2602ba7e elementor-widget elementor-widget-image">
                              <div className="elementor-widget-container">
                                <img className="attachment-large size-large wp-image-148626" width="714" height="1024" src={photo} alt=""  style={{ aspectRatio: "714 / 1024", objectFit: "cover", position: "relative", top: -6 }} />

                              </div>

                            </div>

                            <div className="elementor-element elementor-element-269d3bf elementor-absolute elementor-widget elementor-widget-image">
                              <div className="elementor-widget-container">
                                <img className="attachment-large size-large wp-image-138166" width="588" height="852" src="/templates/romano/rome-7.webp" alt="" />

                              </div>

                            </div>

                            <div className="elementor-element elementor-element-2969f34b elementor-widget__width-inherit elementor-absolute hdr-png-1 swing-slow animated-slow elementor-invisible elementor-widget elementor-widget-image" data-anim="zoomIn" data-delay="600">
                              <div className="elementor-widget-container">
                                <img className="attachment-large size-large wp-image-138170" width="137" height="186" src="/templates/romano/rome-11.webp" alt="" />

                              </div>

                            </div>

                            <div className="elementor-element elementor-element-715b5bab elementor-widget__width-inherit elementor-absolute hdr-png-1 swing-slow animated-slow e-transform elementor-invisible elementor-widget elementor-widget-image" data-anim="zoomIn" data-delay="600">
                              <div className="elementor-widget-container">
                                <img className="attachment-large size-large wp-image-138170" width="137" height="186" src="/templates/romano/rome-11.webp" alt="" />

                              </div>

                            </div>

                            <div className="elementor-element elementor-element-282ef673 elementor-widget__width-inherit elementor-absolute animated-slow elementor-invisible elementor-widget elementor-widget-image" data-anim="zoomIn" data-delay="600">
                              <div className="elementor-widget-container">
                                <img className="attachment-large size-large wp-image-138169" width="237" height="239" src="/templates/romano/rome-10.webp" alt="" />

                              </div>

                            </div>

                            <div className="elementor-element elementor-element-3cd3b59a elementor-widget__width-inherit elementor-absolute animated-slow e-transform elementor-invisible elementor-widget elementor-widget-image" data-anim="zoomIn" data-delay="600">
                              <div className="elementor-widget-container">
                                <img className="attachment-large size-large wp-image-138169" width="237" height="239" src="/templates/romano/rome-10.webp" alt="" />

                              </div>

                            </div>

                            <div className="elementor-element elementor-element-51cf0e6 elementor-widget__width-inherit elementor-absolute hdr-png-1 swing-slow animated-slow elementor-invisible elementor-widget elementor-widget-image" data-anim="zoomIn" data-delay="600">
                              <div className="elementor-widget-container">
                                <img className="attachment-large size-large wp-image-138168" width="176" height="171" src="/templates/romano/rome-9.webp" alt="" />

                              </div>

                            </div>

                            <div className="elementor-element elementor-element-2bdac43b elementor-widget__width-inherit elementor-absolute hdr-png-1 swing-slow animated-slow e-transform elementor-invisible elementor-widget elementor-widget-image" data-anim="zoomIn" data-delay="600">
                              <div className="elementor-widget-container">
                                <img className="attachment-large size-large wp-image-138168" width="176" height="171" src="/templates/romano/rome-9.webp" alt="" />

                              </div>

                            </div>

                            <div className="elementor-element elementor-element-7cc78bdb elementor-widget__width-inherit elementor-absolute animated-slow elementor-invisible elementor-widget elementor-widget-image" data-anim="zoomIn" data-delay="600">
                              <div className="elementor-widget-container">
                                <img className="attachment-large size-large wp-image-138164" width="184" height="222" src="/templates/romano/rome-5.webp" alt="" />

                              </div>

                            </div>

                            <div className="elementor-element elementor-element-392f2d4e elementor-widget__width-inherit elementor-absolute animated-slow e-transform elementor-invisible elementor-widget elementor-widget-image" data-anim="zoomIn" data-delay="600">
                              <div className="elementor-widget-container">
                                <img className="attachment-large size-large wp-image-138164" width="184" height="222" src="/templates/romano/rome-5.webp" alt="" />

                              </div>

                            </div>

                            <div className="elementor-element elementor-element-4397cc42 elementor-widget__width-inherit elementor-absolute hdr-png-1 swing-slow animated-slow elementor-invisible elementor-widget elementor-widget-image" data-anim="zoomIn" data-delay="600">
                              <div className="elementor-widget-container">
                                <img className="attachment-large size-large wp-image-138165" width="130" height="82" src="/templates/romano/rome-6.webp" alt="" />

                              </div>

                            </div>

                            <div className="elementor-element elementor-element-2989f43a elementor-widget__width-inherit elementor-absolute hdr-png-1 swing-slow animated-slow e-transform elementor-invisible elementor-widget elementor-widget-image" data-anim="zoomIn" data-delay="600">
                              <div className="elementor-widget-container">
                                <img className="attachment-large size-large wp-image-138165" width="130" height="82" src="/templates/romano/rome-6.webp" alt="" />

                              </div>

                            </div>

                            <div className="elementor-element elementor-element-1e37f2b elementor-widget__width-inherit elementor-absolute animated-slow elementor-invisible elementor-widget elementor-widget-image" data-anim="zoomIn" data-delay="600">
                              <div className="elementor-widget-container">
                                <img className="attachment-large size-large wp-image-138163" width="174" height="158" src="/templates/romano/rome-4.webp" alt="" />

                              </div>

                            </div>

                            <div className="elementor-element elementor-element-bda304a elementor-widget__width-inherit elementor-absolute animated-slow e-transform elementor-invisible elementor-widget elementor-widget-image" data-anim="zoomIn" data-delay="600">
                              <div className="elementor-widget-container">
                                <img className="attachment-large size-large wp-image-138163" width="174" height="158" src="/templates/romano/rome-4.webp" alt="" />

                              </div>

                            </div>

                            <div className="elementor-element elementor-element-1e3b87b3 elementor-widget elementor-widget-spacer">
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
