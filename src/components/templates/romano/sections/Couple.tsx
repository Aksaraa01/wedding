interface Person {
  name: string
  fullName: string
  parents: string
  instagram?: string
  photo: string
  side: "groom" | "bride"
  parentsLabel: string
}

interface CoupleProps {
  title: string
  intro: string
  groom: Person
  bride: Person
  instagramLabel: string
}

export default function Couple({ title, intro, groom, bride, instagramLabel }: CoupleProps) {
  return (
    <section className="elementor-section elementor-inner-section elementor-element elementor-element-20bb5c09 elementor-section-boxed elementor-section-height-default elementor-section-height-default">
      <div className="elementor-container elementor-column-gap-default">
        <div className="elementor-column elementor-col-100 elementor-inner-column elementor-element elementor-element-776b48fe">
          <div className="elementor-widget-wrap elementor-element-populated">
            <div className="elementor-background-overlay"></div>

            <div className="elementor-element elementor-element-79ae4a96 animated-slow elementor-invisible elementor-widget elementor-widget-heading" data-anim="zoomIn">
              <div className="elementor-widget-container">
                <h2 className="elementor-heading-title elementor-size-default">{title}</h2>

              </div>

            </div>

            <div className="elementor-element elementor-element-2f8edcec animated-slow elementor-invisible elementor-widget elementor-widget-text-editor" data-anim="zoomIn">
              <div className="elementor-widget-container">
                <p>{intro}</p>
              </div>

            </div>

            <div className="elementor-element elementor-element-54e7c2ec elementor-widget elementor-widget-spacer">
              <div className="elementor-widget-container">
                <div className="elementor-spacer">
                  <div className="elementor-spacer-inner"></div>

                </div>

              </div>

            </div>

            <section className="elementor-section elementor-inner-section elementor-element elementor-element-61e1e1d3 elementor-section-boxed elementor-section-height-default elementor-section-height-default">
              <div className="elementor-container elementor-column-gap-default">
                <div className="elementor-column elementor-col-100 elementor-inner-column elementor-element elementor-element-51aac716">
                  <div className="elementor-widget-wrap elementor-element-populated">
                    <section className="elementor-section elementor-inner-section elementor-element elementor-element-320dbae2 elementor-section-boxed elementor-section-height-default elementor-section-height-default">
                      <div className="elementor-container elementor-column-gap-default">
                        <div className="elementor-column elementor-col-100 elementor-inner-column elementor-element elementor-element-38d7a797">
                          <div className="elementor-widget-wrap elementor-element-populated">
                            <div className="elementor-element elementor-element-5f3f2056 animated-slow elementor-absolute e-transform elementor-invisible elementor-widget elementor-widget-image" data-anim="fadeInUp" data-delay="1600">
                              <div className="elementor-widget-container">
                                <img className="attachment-large size-large wp-image-138333" width="229" height="302" src="/templates/romano/rome-17.webp" alt="" />

                              </div>

                            </div>

                            <div className="elementor-element elementor-element-4d786daf animated-slow elementor-absolute e-transform elementor-invisible elementor-widget elementor-widget-image" data-anim="zoomIn" data-delay="1300">
                              <div className="elementor-widget-container">
                                <img className="attachment-large size-large wp-image-138332" width="265" height="1024" src="/templates/romano/rome-16.webp" alt="" />

                              </div>

                            </div>

                            <div className="elementor-element elementor-element-7c3c9ba9 animated-slow elementor-absolute e-transform elementor-widget elementor-widget-image">
                              <div className="elementor-widget-container">
                                <img className="attachment-large size-large wp-image-138330" width="800" height="556" src="/templates/romano/rome-14.webp" alt="" />

                              </div>

                            </div>

                            <div className="elementor-element elementor-element-34f401f9 animated-slow elementor-absolute e-transform elementor-widget elementor-widget-image">
                              <div className="elementor-widget-container">
                                <img className="attachment-large size-large wp-image-138331" width="608" height="542" src="/templates/romano/rome-15.webp" alt="" />

                              </div>

                            </div>

                            <div className="elementor-element elementor-element-56d6c855 animated-slow elementor-absolute elementor-invisible elementor-widget elementor-widget-image" data-anim="zoomIn" data-delay="1600">
                              <div className="elementor-widget-container">
                                <img className="attachment-large size-large wp-image-138332" width="265" height="1024" src="/templates/romano/rome-16.webp" alt="" />

                              </div>

                            </div>

                            <div className="elementor-element elementor-element-e01f414 animated-slow elementor-absolute hdr-png-1 swing-slow e-transform elementor-invisible elementor-widget elementor-widget-image" data-anim="zoomIn" data-delay="1300">
                              <div className="elementor-widget-container">
                                <img className="attachment-large size-large wp-image-138338" width="237" height="418" src="/templates/romano/rome-22.webp" alt="" />

                              </div>

                            </div>

                            <div className="elementor-element elementor-element-5cec65a3 animated-slow elementor-absolute elementor-invisible elementor-widget elementor-widget-image" data-anim="zoomIn" data-delay="1200">
                              <div className="elementor-widget-container">
                                <img className="attachment-large size-large wp-image-138335" width="348" height="251" src="/templates/romano/rome-19.webp" alt="" />

                              </div>

                            </div>

                            <div className="elementor-element elementor-element-e8ab2bc animated-slow elementor-absolute hdr-png-1 swing-slow elementor-invisible elementor-widget elementor-widget-image" data-anim="zoomIn" data-delay="1500">
                              <div className="elementor-widget-container">
                                <img className="attachment-large size-large wp-image-138336" width="146" height="199" src="/templates/romano/rome-20.webp" alt="" />

                              </div>

                            </div>

                            <div className="elementor-element elementor-element-604b7d70 animated-slow elementor-absolute elementor-invisible elementor-widget elementor-widget-image" data-anim="zoomIn" data-delay="1400">
                              <div className="elementor-widget-container">
                                <img className="attachment-large size-large wp-image-138337" width="342" height="199" src="/templates/romano/rome-21.webp" alt="" />

                              </div>

                            </div>

                            <div className="elementor-element elementor-element-2547271b animated-slow elementor-invisible elementor-widget elementor-widget-image" data-anim="fadeInUp">
                              <div className="elementor-widget-container">
                                <img src={groom.photo} alt="" style={{ aspectRatio: "1080 / 1450", objectFit: "cover" }} />

                              </div>

                            </div>

                            <div className="elementor-element elementor-element-5854d733 animated-slow elementor-absolute e-transform elementor-invisible elementor-widget elementor-widget-image" data-anim="fadeInUp">
                              <div className="elementor-widget-container">
                                <img className="attachment-large size-large wp-image-138339" width="783" height="1024" src="/templates/romano/rome-23.webp" alt="" />

                              </div>

                            </div>

                            <div className="elementor-element elementor-element-7eefba20 animated-slow elementor-absolute e-transform elementor-invisible elementor-widget elementor-widget-image" data-anim="zoomIn" data-delay="1600">
                              <div className="elementor-widget-container">
                                <img className="attachment-large size-large wp-image-138160" width="378" height="533" src="/templates/romano/rome-1.webp" alt="" />

                              </div>

                            </div>

                          </div>

                        </div>

                      </div>

                    </section>

                    <div className="elementor-element elementor-element-6bbe9d3e animated-slow elementor-absolute e-transform elementor-widget elementor-widget-image">
                      <div className="elementor-widget-container">
                        <img className="attachment-large size-large wp-image-138334" width="800" height="281" src="/templates/romano/rome-18.webp" alt="" />

                      </div>

                    </div>

                    <div className="elementor-element elementor-element-7bf25ae animated-slow elementor-invisible elementor-widget elementor-widget-heading" data-anim="fadeInLeft">
                      <div className="elementor-widget-container">
                        <h2 className="elementor-heading-title elementor-size-default">{groom.name}</h2>

                      </div>

                    </div>

                    <div className="elementor-element elementor-element-c1e6089 animated-slow elementor-invisible elementor-widget elementor-widget-heading" data-anim="fadeInLeft">
                      <div className="elementor-widget-container">
                        <h2 className="elementor-heading-title elementor-size-default">{groom.fullName}</h2>

                      </div>

                    </div>

                    <div className="elementor-element elementor-element-2d32ddb animated-slow elementor-invisible elementor-widget elementor-widget-text-editor" data-anim="fadeInLeft">
                      <div className="elementor-widget-container">
                        {groom.parents}
                      </div>

                    </div>

                    <div className={`elementor-element elementor-element-5421917e elementor-align-left animated-slow elementor-invisible elementor-widget elementor-widget-button${groom.instagram ? "" : " romano-empty"}`} data-anim="fadeInLeft">
                      <div className="elementor-widget-container">
                        <div className="elementor-button-wrapper">
                          <a className="elementor-button elementor-button-link elementor-size-sm elementor-animation-grow" href={groom.instagram || undefined} target="_blank" rel="noopener noreferrer">
                            <span className="elementor-button-content-wrapper">
                              <span className="elementor-button-icon">
                                <svg className="e-font-icon-svg e-fab-instagram" viewBox="0 0 448 512" xmlns="http://www.w3.org/2000/svg">
                                  <path d="M224.1 141c-63.6 0-114.9 51.3-114.9 114.9s51.3 114.9 114.9 114.9S339 319.5 339 255.9 287.7 141 224.1 141zm0 189.6c-41.1 0-74.7-33.5-74.7-74.7s33.5-74.7 74.7-74.7 74.7 33.5 74.7 74.7-33.6 74.7-74.7 74.7zm146.4-194.3c0 14.9-12 26.8-26.8 26.8-14.9 0-26.8-12-26.8-26.8s12-26.8 26.8-26.8 26.8 12 26.8 26.8zm76.1 27.2c-1.7-35.9-9.9-67.7-36.2-93.9-26.2-26.2-58-34.4-93.9-36.2-37-2.1-147.9-2.1-184.9 0-35.8 1.7-67.6 9.9-93.9 36.1s-34.4 58-36.2 93.9c-2.1 37-2.1 147.9 0 184.9 1.7 35.9 9.9 67.7 36.2 93.9s58 34.4 93.9 36.2c37 2.1 147.9 2.1 184.9 0 35.9-1.7 67.7-9.9 93.9-36.2 26.2-26.2 34.4-58 36.2-93.9 2.1-37 2.1-147.8 0-184.8zM398.8 388c-7.8 19.6-22.9 34.7-42.6 42.6-29.5 11.7-99.5 9-132.1 9s-102.7 2.6-132.1-9c-19.6-7.8-34.7-22.9-42.6-42.6-11.7-29.5-9-99.5-9-132.1s-2.6-102.7 9-132.1c7.8-19.6 22.9-34.7 42.6-42.6 29.5-11.7 99.5-9 132.1-9s102.7-2.6 132.1 9c19.6 7.8 34.7 22.9 42.6 42.6 11.7 29.5 9 99.5 9 132.1s2.7 102.7-9 132.1z"></path>

                                </svg>

                              </span>

                              <span className="elementor-button-text">{instagramLabel}</span>

                            </span>

                          </a>

                        </div>

                      </div>

                    </div>

                  </div>

                </div>

              </div>

            </section>

            <div className="elementor-element elementor-element-26cc7647 elementor-widget elementor-widget-spacer">
              <div className="elementor-widget-container">
                <div className="elementor-spacer">
                  <div className="elementor-spacer-inner"></div>

                </div>

              </div>

            </div>

            <section className="elementor-section elementor-inner-section elementor-element elementor-element-12c7f384 elementor-section-boxed elementor-section-height-default elementor-section-height-default">
              <div className="elementor-container elementor-column-gap-default">
                <div className="elementor-column elementor-col-100 elementor-inner-column elementor-element elementor-element-71db0f7">
                  <div className="elementor-widget-wrap elementor-element-populated">
                    <section className="elementor-section elementor-inner-section elementor-element elementor-element-158472bf elementor-section-boxed elementor-section-height-default elementor-section-height-default">
                      <div className="elementor-container elementor-column-gap-default">
                        <div className="elementor-column elementor-col-100 elementor-inner-column elementor-element elementor-element-36576957">
                          <div className="elementor-widget-wrap elementor-element-populated">
                            <div className="elementor-element elementor-element-43c766fc animated-slow elementor-absolute elementor-invisible elementor-widget elementor-widget-image" data-anim="fadeInUp" data-delay="1600">
                              <div className="elementor-widget-container">
                                <img className="attachment-large size-large wp-image-138333" width="229" height="302" src="/templates/romano/rome-17.webp" alt="" />

                              </div>

                            </div>

                            <div className="elementor-element elementor-element-23be5abc animated-slow elementor-absolute elementor-invisible elementor-widget elementor-widget-image" data-anim="zoomIn" data-delay="1300">
                              <div className="elementor-widget-container">
                                <img className="attachment-large size-large wp-image-138332" width="265" height="1024" src="/templates/romano/rome-16.webp" alt="" />

                              </div>

                            </div>

                            <div className="elementor-element elementor-element-4cb691ce animated-slow elementor-absolute elementor-widget elementor-widget-image">
                              <div className="elementor-widget-container">
                                <img className="attachment-large size-large wp-image-138330" width="800" height="556" src="/templates/romano/rome-14.webp" alt="" />

                              </div>

                            </div>

                            <div className="elementor-element elementor-element-35d1b189 animated-slow elementor-absolute elementor-widget elementor-widget-image">
                              <div className="elementor-widget-container">
                                <img className="attachment-large size-large wp-image-138331" width="608" height="542" src="/templates/romano/rome-15.webp" alt="" />

                              </div>

                            </div>

                            <div className="elementor-element elementor-element-d4bff8 animated-slow elementor-absolute e-transform elementor-invisible elementor-widget elementor-widget-image" data-anim="zoomIn" data-delay="1600">
                              <div className="elementor-widget-container">
                                <img className="attachment-large size-large wp-image-138332" width="265" height="1024" src="/templates/romano/rome-16.webp" alt="" />

                              </div>

                            </div>

                            <div className="elementor-element elementor-element-6f2e21ab animated-slow elementor-absolute hdr-png-1 swing-slow e-transform e-transform elementor-invisible elementor-widget elementor-widget-image" data-anim="zoomIn" data-delay="1300">
                              <div className="elementor-widget-container">
                                <img className="attachment-large size-large wp-image-138338" width="237" height="418" src="/templates/romano/rome-22.webp" alt="" />

                              </div>

                            </div>

                            <div className="elementor-element elementor-element-a832c6f animated-slow elementor-absolute e-transform elementor-invisible elementor-widget elementor-widget-image" data-anim="zoomIn" data-delay="1200">
                              <div className="elementor-widget-container">
                                <img className="attachment-large size-large wp-image-138335" width="348" height="251" src="/templates/romano/rome-19.webp" alt="" />

                              </div>

                            </div>

                            <div className="elementor-element elementor-element-2eb3e51f animated-slow elementor-absolute hdr-png-1 swing-slow e-transform elementor-invisible elementor-widget elementor-widget-image" data-anim="zoomIn" data-delay="1500">
                              <div className="elementor-widget-container">
                                <img className="attachment-large size-large wp-image-138336" width="146" height="199" src="/templates/romano/rome-20.webp" alt="" />

                              </div>

                            </div>

                            <div className="elementor-element elementor-element-78d1505 animated-slow elementor-absolute e-transform elementor-invisible elementor-widget elementor-widget-image" data-anim="zoomIn" data-delay="1400">
                              <div className="elementor-widget-container">
                                <img className="attachment-large size-large wp-image-138337" width="342" height="199" src="/templates/romano/rome-21.webp" alt="" />

                              </div>

                            </div>

                            <div className="elementor-element elementor-element-788d7ec8 animated-slow elementor-invisible elementor-widget elementor-widget-image" data-anim="fadeInUp">
                              <div className="elementor-widget-container">
                                <img src={bride.photo} alt="" style={{ aspectRatio: "1080 / 1450", objectFit: "cover" }} />

                              </div>

                            </div>

                            <div className="elementor-element elementor-element-e1837f7 animated-slow elementor-absolute e-transform elementor-invisible elementor-widget elementor-widget-image" data-anim="fadeInUp">
                              <div className="elementor-widget-container">
                                <img className="attachment-large size-large wp-image-138339" width="783" height="1024" src="/templates/romano/rome-23.webp" alt="" />

                              </div>

                            </div>

                            <div className="elementor-element elementor-element-1a7588d2 animated-slow elementor-absolute elementor-invisible elementor-widget elementor-widget-image" data-anim="zoomIn" data-delay="1600">
                              <div className="elementor-widget-container">
                                <img className="attachment-large size-large wp-image-138160" width="378" height="533" src="/templates/romano/rome-1.webp" alt="" />

                              </div>

                            </div>

                          </div>

                        </div>

                      </div>

                    </section>

                    <div className="elementor-element elementor-element-29773189 animated-slow elementor-absolute elementor-widget elementor-widget-image">
                      <div className="elementor-widget-container">
                        <img className="attachment-large size-large wp-image-138334" width="800" height="281" src="/templates/romano/rome-18.webp" alt="" />

                      </div>

                    </div>

                    <div className="elementor-element elementor-element-18e8a2ab animated-slow elementor-invisible elementor-widget elementor-widget-heading" data-anim="fadeInRight">
                      <div className="elementor-widget-container">
                        <h2 className="elementor-heading-title elementor-size-default">{bride.name}</h2>

                      </div>

                    </div>

                    <div className="elementor-element elementor-element-3409d40e animated-slow elementor-invisible elementor-widget elementor-widget-heading" data-anim="fadeInRight">
                      <div className="elementor-widget-container">
                        <h2 className="elementor-heading-title elementor-size-default">{bride.fullName}</h2>

                      </div>

                    </div>

                    <div className="elementor-element elementor-element-5ab5bcf0 animated-slow elementor-invisible elementor-widget elementor-widget-text-editor" data-anim="fadeInRight">
                      <div className="elementor-widget-container">
                        {bride.parents}
                      </div>

                    </div>

                    <div className={`elementor-element elementor-element-39f1d1f6 elementor-align-right animated-slow elementor-invisible elementor-widget elementor-widget-button${bride.instagram ? "" : " romano-empty"}`} data-anim="fadeInRight">
                      <div className="elementor-widget-container">
                        <div className="elementor-button-wrapper">
                          <a className="elementor-button elementor-button-link elementor-size-sm elementor-animation-grow" href={bride.instagram || undefined} target="_blank" rel="noopener noreferrer">
                            <span className="elementor-button-content-wrapper">
                              <span className="elementor-button-icon">
                                <svg className="e-font-icon-svg e-fab-instagram" viewBox="0 0 448 512" xmlns="http://www.w3.org/2000/svg">
                                  <path d="M224.1 141c-63.6 0-114.9 51.3-114.9 114.9s51.3 114.9 114.9 114.9S339 319.5 339 255.9 287.7 141 224.1 141zm0 189.6c-41.1 0-74.7-33.5-74.7-74.7s33.5-74.7 74.7-74.7 74.7 33.5 74.7 74.7-33.6 74.7-74.7 74.7zm146.4-194.3c0 14.9-12 26.8-26.8 26.8-14.9 0-26.8-12-26.8-26.8s12-26.8 26.8-26.8 26.8 12 26.8 26.8zm76.1 27.2c-1.7-35.9-9.9-67.7-36.2-93.9-26.2-26.2-58-34.4-93.9-36.2-37-2.1-147.9-2.1-184.9 0-35.8 1.7-67.6 9.9-93.9 36.1s-34.4 58-36.2 93.9c-2.1 37-2.1 147.9 0 184.9 1.7 35.9 9.9 67.7 36.2 93.9s58 34.4 93.9 36.2c37 2.1 147.9 2.1 184.9 0 35.9-1.7 67.7-9.9 93.9-36.2 26.2-26.2 34.4-58 36.2-93.9 2.1-37 2.1-147.8 0-184.8zM398.8 388c-7.8 19.6-22.9 34.7-42.6 42.6-29.5 11.7-99.5 9-132.1 9s-102.7 2.6-132.1-9c-19.6-7.8-34.7-22.9-42.6-42.6-11.7-29.5-9-99.5-9-132.1s-2.6-102.7 9-132.1c7.8-19.6 22.9-34.7 42.6-42.6 29.5-11.7 99.5-9 132.1-9s102.7-2.6 132.1 9c19.6 7.8 34.7 22.9 42.6 42.6 11.7 29.5 9 99.5 9 132.1s2.7 102.7-9 132.1z"></path>

                                </svg>

                              </span>

                              <span className="elementor-button-text">{instagramLabel}</span>

                            </span>

                          </a>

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
