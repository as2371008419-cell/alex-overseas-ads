"use client"
import type {ReactNode} from "react"

// Both the aperture and its handles follow the same drag, in the element's own coordinates.
export default function PullFrame({children, variant}:{children:ReactNode;variant:"hero"|"question"|"answer"|"demand"}) {
  return <div className={"pullFrame pull-"+variant}>
    <div className="pullContent">{children}</div>
    <div className="pullRail" aria-hidden="true">
      <div className="pullBounds">
        <b/><b/><b/><b/>
        <svg viewBox="0 0 20 24" fill="currentColor">
          <path stroke="#101116" strokeWidth="1.3" strokeLinejoin="round" d="M2 1.8 18.7 15l-7.5.25L5.8 22Z"/>
        </svg>
      </div>
    </div>
  </div>
}
