import Gallery from "./Gallery"

interface VideoGalleryProps {
  showVideo: boolean
  videoTitle: string
  videoIntro: string
  videoPlayLabel: string
  videoUrl: string
  videoHref: string
  videoThumb: string
  galleryTitle: string
  galleryQuote: string
  photos: string[]
  eagerPhotos?: boolean
  onOpenPhoto: (index: number) => void
  openLabel: (n: number, total: number) => string
}

export default function VideoGallery({
  showVideo,
  videoTitle,
  videoIntro,
  videoPlayLabel,
  videoUrl,
  videoHref,
  videoThumb,
  galleryTitle,
  galleryQuote,
  photos,
  eagerPhotos,
  onOpenPhoto,
  openLabel,
}: VideoGalleryProps) {
  return (
    <section className="elementor-section elementor-inner-section elementor-element elementor-element-56a16ca4 elementor-section-boxed elementor-section-height-default elementor-section-height-default">
      <div className="elementor-container elementor-column-gap-default">
        <div className="elementor-column elementor-col-100 elementor-inner-column elementor-element elementor-element-6f69c2bb">
          <div className="elementor-widget-wrap elementor-element-populated">
            <div className="elementor-background-overlay"></div>

            <div className="elementor-element elementor-element-9c9dc89 elementor-absolute animated-slow e-transform elementor-invisible elementor-widget elementor-widget-image" data-anim="fadeInUp">
              <div className="elementor-widget-container">
                <img className="attachment-large size-large wp-image-145991" width="800" height="236" src="/templates/romano/rome-68.webp" alt="" />

              </div>

            </div>

            <div className="elementor-element elementor-element-2feb4fa2 elementor-absolute animated-slow elementor-invisible elementor-widget elementor-widget-image" data-anim="fadeInUp">
              <div className="elementor-widget-container">
                <img className="attachment-large size-large wp-image-145221" width="594" height="226" src="/templates/romano/rome-65.webp" alt="" />

              </div>

            </div>

            <section className="elementor-section elementor-inner-section elementor-element elementor-element-6dc47f2c elementor-section-boxed elementor-section-height-default elementor-section-height-default">
              <div className="elementor-container elementor-column-gap-default">
                <div className="elementor-column elementor-col-100 elementor-inner-column elementor-element elementor-element-1b207996">
                  <div className="elementor-widget-wrap elementor-element-populated">
                    <div className="elementor-background-overlay"></div>

                    {showVideo ? (
                      <>
                      <div className="elementor-element elementor-element-259f4e41 animated-slow elementor-invisible elementor-widget elementor-widget-heading" data-anim="zoomIn">
                        <div className="elementor-widget-container">
                          <h2 className="elementor-heading-title elementor-size-default">{videoTitle}</h2>
  
                        </div>
  
                      </div>
  
                      <div className="elementor-element elementor-element-1d8c2b8 animated-slow elementor-invisible elementor-widget elementor-widget-video" data-anim="zoomIn" data-delay="500">
                        <div className="elementor-widget-container">
                          <div className="elementor-wrapper elementor-open-inline">
                            {videoUrl ? (
                              /youtu\.be|youtube\.com/.test(videoUrl) ? (
                                <iframe
                                  className="elementor-video"
                                  src={videoUrl}
                                  title={videoTitle}
                                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                                  allowFullScreen
                                  referrerPolicy="strict-origin-when-cross-origin"
                                  width={640}
                                  height={360}
                                />
                              ) : (
                                <video className="elementor-video" src={videoUrl} poster={videoThumb} controls playsInline />
                              )
                            ) : null}
  
                          </div>
  
                        </div>
  
                      </div>
  
                      <div className="elementor-element elementor-element-6e4ae66e animated-slow elementor-invisible elementor-widget elementor-widget-text-editor" data-anim="zoomIn">
                        <div className="elementor-widget-container">
                          <p>{videoIntro}</p>
  
                        </div>
  
                      </div>
  
                      <div className="elementor-element elementor-element-13d9ac6b elementor-align-center animated-slow elementor-invisible elementor-widget elementor-widget-button" data-anim="zoomIn">
                        <div className="elementor-widget-container">
                          <div className="elementor-button-wrapper">
                            <a className="elementor-button elementor-button-link elementor-size-sm elementor-animation-grow" href={videoHref || videoUrl} target="_blank" rel="noopener noreferrer">
                              <span className="elementor-button-content-wrapper">
                                <span className="elementor-button-icon">
                                  <svg className="e-font-icon-svg e-far-play-circle" viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg">
                                    <path d="M371.7 238l-176-107c-15.8-8.8-35.7 2.5-35.7 21v208c0 18.4 19.8 29.8 35.7 21l176-101c16.4-9.1 16.4-32.8 0-42zM504 256C504 119 393 8 256 8S8 119 8 256s111 248 248 248 248-111 248-248zm-448 0c0-110.5 89.5-200 200-200s200 89.5 200 200-89.5 200-200 200S56 366.5 56 256z"></path>
  
                                  </svg>
  
                                </span>
  
                                <span className="elementor-button-text">{videoPlayLabel}</span>
  
                              </span>
  
                            </a>
  
                          </div>
  
                        </div>
  
                      </div>
                      </>
                    ) : null}

                    <div className="elementor-element elementor-element-24595a48 elementor-widget elementor-widget-spacer">
                      <div className="elementor-widget-container">
                        <div className="elementor-spacer">
                          <div className="elementor-spacer-inner"></div>

                        </div>

                      </div>

                    </div>

                    <div className="elementor-element elementor-element-4da01db9 animated-slow elementor-invisible elementor-widget elementor-widget-heading" data-anim="zoomIn">
                      <div className="elementor-widget-container">
                        <h2 className="elementor-heading-title elementor-size-default">{galleryTitle}</h2>

                      </div>

                    </div>

                    <div className="elementor-element elementor-element-54250fb7 animated-slow elementor-invisible elementor-widget elementor-widget-text-editor" data-anim="zoomIn">
                      <div className="elementor-widget-container">
                        <div className="elementor-element elementor-element-1a799641 elementor-widget elementor-widget-text-editor">
                          <div className="elementor-widget-container">
                            <p>{galleryQuote}</p>

                          </div>

                        </div>

                      </div>

                    </div>

                    <Gallery photos={photos} eager={eagerPhotos} onOpen={onOpenPhoto} openLabel={openLabel} />

                    <div className="elementor-element elementor-element-4dcb6979 elementor-widget elementor-widget-spacer">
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
  )
}
