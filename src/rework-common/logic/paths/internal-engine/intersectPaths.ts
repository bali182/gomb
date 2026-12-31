import { createFilledPaths } from './createFilledPaths'
import { deduplicateSegments } from './deduplicateSegments'
import type { FilledPath } from './geometry/FilledPath'
import type { PathSegment } from './geometry/PathSegment'
import { getBoundarySegments } from './getBoundarySegments'
import { joinBoundarySegments } from './joinBoundarySegments'
import { splitBoundarySegments } from './splitBoundarySegments'

export const intersectPaths = (first: readonly FilledPath[], second: readonly FilledPath[]): FilledPath[] => {
  const boundarySegments = [...getBoundarySegments(first), ...getBoundarySegments(second)]
  const splitSegments = splitBoundarySegments(boundarySegments)
  const uniqueSegments = deduplicateSegments(splitSegments)
  const resultSegments: PathSegment[] = []

  for (const segment of uniqueSegments) {
    const [left, right] = segment.getLeftAndRightPoints()
    const firstLeft = first.some((path) => {
      return path.containsInterior(left)
    })
    const firstRight = first.some((path) => {
      return path.containsInterior(right)
    })
    const secondLeft = second.some((path) => {
      return path.containsInterior(left)
    })
    const secondRight = second.some((path) => {
      return path.containsInterior(right)
    })
    const leftFilled = firstLeft && secondLeft
    const rightFilled = firstRight && secondRight

    if (leftFilled === rightFilled) {
      continue
    }

    resultSegments.push(leftFilled ? segment : segment.reverse())
  }

  return createFilledPaths(joinBoundarySegments(resultSegments))
}
