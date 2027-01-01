import type { PathSegment } from './geometry/PathSegment'
import { splitSegmentByBoundaries } from './splitSegmentByBoundaries'

export const splitBoundarySegments = (segments: readonly PathSegment[]): PathSegment[] => {
  return segments.flatMap((segment, segmentIndex) => {
    return splitSegmentByBoundaries(
      segment,
      segments.filter((_, boundaryIndex) => {
        return boundaryIndex !== segmentIndex
      }),
    )
  })
}
