import { createFilledPaths } from './createFilledPaths'
import { deduplicateSegments } from './deduplicateSegments'
import type { FilledPath } from './geometry/FilledPath'
import type { PathSegment } from './geometry/PathSegment'
import { getBoundarySegments } from './getBoundarySegments'
import { joinBoundarySegments } from './joinBoundarySegments'
import { splitBoundarySegments } from './splitBoundarySegments'

export const unionPaths = (paths: readonly FilledPath[]): FilledPath[] => {
  const boundarySegments = getBoundarySegments(paths)
  const splitSegments = splitBoundarySegments(boundarySegments)
  const uniqueSegments = deduplicateSegments(splitSegments)
  const resultSegments: PathSegment[] = []

  for (const segment of uniqueSegments) {
    const [left, right] = segment.getLeftAndRightPoints()
    const leftFilled = paths.some((path) => {
      return path.containsInterior(left)
    })
    const rightFilled = paths.some((path) => {
      return path.containsInterior(right)
    })

    if (leftFilled === rightFilled) {
      continue
    }

    resultSegments.push(leftFilled ? segment : segment.reverse())
  }

  return createFilledPaths(joinBoundarySegments(resultSegments))
}
