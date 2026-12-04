interface PhotoBandProps {
  /** A photograph from the couple's gallery (the reference uses a full-bleed frame). */
  photo: string
  /** Element ids differ between the two bands in the reference (scrolling rhythm). */
  variant: "a" | "b"
}

// Romano — full-bleed photo band between chapters.
export default function PhotoBand({ photo, variant }: PhotoBandProps) {
  const ids =
    variant === "a"
      ? {
          section: "75013437",
          column: "1d4db207",
          image: "38592fcb",
        }
      : {
          section: "33797937",
          column: "68156be2",
          image: "76fc07cb",
        }
  if (!photo) return null
  return (
    <section
      className={`elementor-section elementor-inner-section elementor-element elementor-element-${ids.section} elementor-section-boxed elementor-section-height-default elementor-section-height-default`}
    >
      <div className="elementor-container elementor-column-gap-default">
        <div
          className={`elementor-column elementor-col-100 elementor-inner-column elementor-element elementor-element-${ids.column}`}
        >
          <div className="elementor-widget-wrap elementor-element-populated">
            <div
              className={`elementor-element elementor-element-${ids.image} elementor-widget elementor-widget-image`}
            >
              <div className="elementor-widget-container">
                <img src={photo} alt="" loading="lazy" decoding="async" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
