import Wishes from "../Wishes"

interface WishesSectionProps {
  title: string
  intro: string
  copy: {
    nameLabel: string
    namePlaceholder: string
    messageLabel: string
    messagePlaceholder: string
    submit: string
    empty: string
  }
  profile: {
    weddingProfileId?: string
    guestId?: string
    guestName?: string
    guestLinkStrict?: boolean
    language?: "id" | "en"
  }
}

// Romano — the wishes wall sits on the reference's marbled band.
export default function WishesSection({ title, intro, copy, profile }: WishesSectionProps) {
  return (
    <section className="elementor-section elementor-inner-section elementor-element elementor-element-726c388e bg-2 elementor-section-boxed elementor-section-height-default elementor-section-height-default">
      <div className="elementor-container elementor-column-gap-default">
        <div className="elementor-column elementor-col-100 elementor-inner-column elementor-element elementor-element-5edc28bd">
          <div className="elementor-widget-wrap elementor-element-populated">
            <div className="elementor-background-overlay"></div>

            <div className="elementor-element elementor-element-6adf5f61 elementor-absolute animated-slow elementor-invisible elementor-widget elementor-widget-html" data-anim="fadeInDown" data-delay="1100">
              <div className="elementor-widget-container">
                <img src="/templates/romano/rome-67-gif-revisi.webp" alt="" />

              </div>

            </div>

            <div className="elementor-element elementor-element-46e24153 elementor-absolute animated-slow elementor-invisible elementor-widget elementor-widget-image" data-anim="zoomIn" data-delay="700">
              <div className="elementor-widget-container">
                <img className="attachment-large size-large wp-image-139524" width="354" height="190" src="/templates/romano/rome-27.webp" alt="" />

              </div>

            </div>

            <div className="elementor-element elementor-element-cb1d571 elementor-absolute animated-slow elementor-invisible elementor-widget elementor-widget-image" data-anim="fadeInRight">
              <div className="elementor-widget-container">
                <img className="attachment-large size-large wp-image-139523" width="493" height="535" src="/templates/romano/rome-26.webp" alt="" />

              </div>

            </div>

            <div className="elementor-element elementor-element-cd2a494 elementor-absolute animated-slow e-transform elementor-invisible elementor-widget elementor-widget-image" data-anim="fadeInLeft">
              <div className="elementor-widget-container">
                <img className="attachment-large size-large wp-image-139523" width="493" height="535" src="/templates/romano/rome-26.webp" alt="" />

              </div>

            </div>

            <section className="elementor-section elementor-inner-section elementor-element elementor-element-6a1f1fb5 elementor-section-boxed elementor-section-height-default elementor-section-height-default">
              <div className="elementor-container elementor-column-gap-default">
                <div className="elementor-column elementor-col-100 elementor-inner-column elementor-element elementor-element-686be1ff">
                  <div className="elementor-widget-wrap elementor-element-populated">
                    <div className="elementor-background-overlay"></div>

                    <div className="elementor-element elementor-element-2a087cf7 elementor-widget elementor-widget-heading">
                      <div className="elementor-widget-container">
                        <h2 className="elementor-heading-title elementor-size-default">{title}</h2>

                      </div>

                    </div>

                    <div className="elementor-element elementor-element-d7b2fa1 elementor-widget elementor-widget-text-editor">
                      <div className="elementor-widget-container">
                        <p>{intro}</p>

                      </div>

                    </div>

                    <Wishes
                      weddingProfileId={profile.weddingProfileId}
                      guestId={profile.guestId}
                      guestName={profile.guestName}
                      guestLinkStrict={profile.guestLinkStrict}
                      language={profile.language}
                      nameLabel={copy.nameLabel}
                      namePlaceholder={copy.namePlaceholder}
                      messageLabel={copy.messageLabel}
                      messagePlaceholder={copy.messagePlaceholder}
                      submitLabel={copy.submit}
                      emptyLabel={copy.empty}
                    />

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
