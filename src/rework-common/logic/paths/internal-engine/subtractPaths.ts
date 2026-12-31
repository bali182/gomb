import { createFilledPaths } from './createFilledPaths'
import { deduplicateSegments } from './deduplicateSegments'
import type { FilledPath } from './geometry/FilledPath'
import type { PathSegment } from './geometry/PathSegment'
import { getBoundarySegments } from './getBoundarySegments'
import { joinBoundarySegments } from './joinBoundarySegments'
import { splitBoundarySegments } from './splitBoundarySegments'

export const subtractPaths = (source: readonly FilledPath[], toRemove: readonly FilledPath[]): FilledPath[] => {
  const boundarySegments = [...getBoundarySegments(source), ...getBoundarySegments(toRemove)]
  const splitSegments = splitBoundarySegments(boundarySegments)
  const uniqueSegments = deduplicateSegments(splitSegments)
  const resultSegments: PathSegment[] = []

  for (const segment of uniqueSegments) {
    const [left, right] = segment.getLeftAndRightPoints()
    const sourceLeft = source.some((path) => {
      return path.containsInterior(left)
    })
    const sourceRight = source.some((path) => {
      return path.containsInterior(right)
    })
    const removeLeft = toRemove.some((path) => {
      return path.containsInterior(left)
    })
    const removeRight = toRemove.some((path) => {
      return path.containsInterior(right)
    })
    const leftFilled = sourceLeft && !removeLeft
    const rightFilled = sourceRight && !removeRight

    if (leftFilled === rightFilled) {
      continue
    }

    resultSegments.push(leftFilled ? segment : segment.reverse())
  }

  return createFilledPaths(joinBoundarySegments(resultSegments))
}
