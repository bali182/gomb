import type { FilledPath } from './geometry/FilledPath'
import type { PathSegment } from './geometry/PathSegment'

export const getBoundarySegments = (paths: readonly FilledPath[]): PathSegment[] => {
  const segments: PathSegment[] = []

  for (const path of paths) {
    segments.push(...path.outline)

    for (const hole of path.holes) {
      segments.push(...hole)
    }
  }

  return segments
}
