import type { OrnNode } from "./ornaments"
import { ornament } from "./assets"

type Props = {
  nodes: OrnNode[]
  /** Above-the-fold ornament clusters load eagerly (gate + desktop pane). */
  eager?: boolean
  /** Photo injected into the masked portrait slot of the couple frame. */
  photo?: string
  photoAlt?: string
}

function OrnNodeView({ node, eager, photo, photoAlt }: { node: OrnNode; eager: boolean; photo?: string; photoAlt?: string }) {
  if (node.s) {
    return (
      <img
        src={ornament(node.s)}
        alt=""
        loading={eager ? "eager" : "lazy"}
        decoding="async"
        fetchPriority={eager ? "high" : "auto"}
      />
    )
  }
  if (node.ph) {
    return (
      <div className={node.c}>
        <div className="couple-picture">
          {photo ? <img className="img" src={photo} alt={photoAlt || ""} loading="lazy" decoding="async" /> : null}
        </div>
      </div>
    )
  }
  return (
    <div
      className={node.c}
      data-aos={node.a || undefined}
      data-aos-duration={node.d || undefined}
      data-aos-delay={node.y || undefined}
    >
      {node.k?.map((child, i) => (
        <OrnNodeView key={i} node={child} eager={eager} photo={photo} photoAlt={photoAlt} />
      ))}
    </div>
  )
}

/** Renders one or more reference ornament trees in their original nesting. */
export default function Ornaments({ nodes, eager = false, photo, photoAlt }: Props) {
  return (
    <>
      {nodes.map((node, i) => (
        <OrnNodeView key={i} node={node} eager={eager} photo={photo} photoAlt={photoAlt} />
      ))}
    </>
  )
}
