import { useEffect, useState } from "react"

function StoryPhotos({ photos }: { photos: string[] }) {
  const [index, setIndex] = useState(0)
  const list = photos.filter(Boolean)
  useEffect(() => {
    if (list.length < 2) return
    const id = window.setInterval(() => setIndex((i) => (i + 1) % list.length), 4000)
    return () => window.clearInterval(id)
  }, [list.length])
  if (list.length === 0) return null
  // One image in normal flow, swapped with a fade: the plate takes the photo's
  // own shape, so a portrait story photo is never truncated by a 3:2 window.
  const src = list[index] || list[0]
  return (
    <span className="romano-story-photos">
      <img key={src} className="romano-story-photos__img" src={src} alt="" loading="lazy" decoding="async" />
    </span>
  )
}

interface StoryItem {
  title: string
  description: string
}

interface StoryProps {
  title: string
  photos: string[]
  items: StoryItem[]
}

export default function Story({ title, photos, items }: StoryProps) {
  return (
    <section className="elementor-section elementor-inner-section elementor-element elementor-element-6a58365f elementor-section-boxed elementor-section-height-default elementor-section-height-default">
      <div className="elementor-container elementor-column-gap-default">
        <div className="elementor-column elementor-col-100 elementor-inner-column elementor-element elementor-element-5266fb78">
          <div className="elementor-widget-wrap elementor-element-populated">
            <div className="elementor-background-overlay"></div>

            <section className="elementor-section elementor-inner-section elementor-element elementor-element-53ce5630 elementor-section-boxed elementor-section-height-default elementor-section-height-default">
              <div className="elementor-container elementor-column-gap-default">
                <div className="elementor-column elementor-col-100 elementor-inner-column elementor-element elementor-element-6531cb6c">
                  <div className="elementor-widget-wrap elementor-element-populated">
                    <div className="elementor-element elementor-element-3cb0a2c elementor-widget elementor-widget-image">
                      <div className="elementor-widget-container">
                        <img className="attachment-large size-large wp-image-143603" width="800" height="37" src="/templates/romano/rome-57a.webp" alt="" />

                      </div>

                    </div>

                  </div>

                </div>

              </div>

            </section>

            <section className="elementor-section elementor-inner-section elementor-element elementor-element-3bd84b7d elementor-section-boxed elementor-section-height-default elementor-section-height-default">
              <div className="elementor-container elementor-column-gap-default">
                <div className="elementor-column elementor-col-100 elementor-inner-column elementor-element elementor-element-2d40caa4">
                  <div className="elementor-widget-wrap elementor-element-populated">
                    <div className="elementor-element elementor-element-1ecd2262 animated-slow elementor-invisible elementor-widget elementor-widget-heading" data-anim="fadeInUp">
                      <div className="elementor-widget-container">
                        <h2 className="elementor-heading-title elementor-size-default">{title}</h2>

                      </div>

                    </div>

                    <div className="elementor-element elementor-element-5ab3b652 animated-slow elementor-invisible elementor-widget elementor-widget-image" data-anim="zoomIn">
                      <div className="elementor-widget-container">
                        <StoryPhotos photos={photos} />

                      </div>

                    </div>

<div className="romano-story">
                      {items.map((item, i) => (
                        <div className="romano-story__item" key={`${item.title || "story"}-${i}`}>
                          <div className="elementor-element elementor-element-63924b05 animated-slow elementor-invisible elementor-widget elementor-widget-heading" data-anim="fadeInUp">
                            <div className="elementor-widget-container">
                              <h2 className="elementor-heading-title elementor-size-default">{item.title}</h2>
                            </div>
                          </div>
                          <div className="elementor-element elementor-element-14cd2984 animated-slow elementor-invisible elementor-widget elementor-widget-text-editor" data-anim="fadeInUp">
                            <div className="elementor-widget-container">
                              <p>{item.description}</p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>

                  </div>

                </div>

              </div>

            </section>

            <section className="elementor-section elementor-inner-section elementor-element elementor-element-5558757a elementor-section-boxed elementor-section-height-default elementor-section-height-default">
              <div className="elementor-container elementor-column-gap-default">
                <div className="elementor-column elementor-col-100 elementor-inner-column elementor-element elementor-element-7790dcd1">
                  <div className="elementor-widget-wrap elementor-element-populated">
                    <div className="elementor-element elementor-element-2b68690a elementor-widget elementor-widget-image">
                      <div className="elementor-widget-container">
                        <img className="attachment-large size-large wp-image-143635" width="713" height="424" src="/templates/romano/rome-57c-rev.webp" alt="" />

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
