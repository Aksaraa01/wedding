import EventFrame from "./EventFrame"

interface InvitingProps {
  title: string
  intro?: string
  names: string[]
}

// Romano — Turut Mengundang, drawn inside the event card's gilded frame so it
// reads as part of the same Roman stationery.
export default function Inviting({ title, intro, names }: InvitingProps) {
  if (names.length === 0) return null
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
              <ul className="romano-inviting">
                {names.map((name, i) => (
                  <li key={`${name}-${i}`} className="romano-inviting__name">
                    {name}
                  </li>
                ))}
              </ul>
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
