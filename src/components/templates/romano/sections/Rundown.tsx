import EventFrame from "./EventFrame"

interface RundownProps {
  title: string
  intro?: string
  items: { time?: string; description?: string }[]
}

// Romano — Susunan Acara, in the same gilded frame as the event cards.
export default function Rundown({ title, intro, items }: RundownProps) {
  const rows = items.filter((item) => (item.time || "").trim() || (item.description || "").trim())
  if (rows.length === 0) return null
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
                  <p>{title}</p>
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
              {intro ? (
                <div
                  className="elementor-element elementor-element-7af7dd11 animated-slow elementor-invisible elementor-widget elementor-widget-text-editor"
                  data-anim="fadeInUp"
                >
                  <div className="elementor-widget-container">
                    <p className="romano-inviting__intro">{intro}</p>
                  </div>
                </div>
              ) : null}
              <ol className="romano-rundown">
                {rows.map((row, i) => (
                  <li className="romano-rundown__row" key={`${row.time || ""}-${i}`}>
                    {row.time ? <span className="romano-rundown__time">{row.time}</span> : null}
                    {row.description ? <span className="romano-rundown__text">{row.description}</span> : null}
                  </li>
                ))}
              </ol>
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
