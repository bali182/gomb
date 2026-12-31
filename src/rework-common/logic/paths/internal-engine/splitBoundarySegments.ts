import type BigNumber from 'bignumber.js'

import { EPSILON } from '../../../constants/layout'
import type { RectSchema } from '../../../schemas/geometry'
import { isDefined } from '../../../utils/isDefined'
import type { PathSegment } from './geometry/PathSegment'

export const splitBoundarySegments = (segments: readonly PathSegment[]): PathSegment[] => {
  const splitProgresses: BigNumber[][] = segments.map(() => {
    return []
  })

  for (let firstIndex = 0; firstIndex < segments.length; firstIndex += 1) {
    const first = segments[firstIndex]

    for (let secondIndex = firstIndex + 1; secondIndex < segments.length; secondIndex += 1) {
      const second = segments[secondIndex]

      if (!doBoundsOverlap(first.getBounds(), second.getBounds())) {
        continue
      }

      for (const intersection of first.getIntersections(second)) {
        splitProgresses[firstIndex].push(intersection.firstProgress)
        splitProgresses[secondIndex].push(intersection.secondProgress)
      }

      addEndpointProgress(first, second.start, splitProgresses[firstIndex])
      addEndpointProgress(first, second.end, splitProgresses[firstIndex])
      addEndpointProgress(second, first.start, splitProgresses[secondIndex])
      addEndpointProgress(second, first.end, splitProgresses[secondIndex])
    }
  }

  return segments.flatMap((segment, index) => {
    return segment.splitAt(splitProgresses[index])
  })
}

const addEndpointProgress = (segment: PathSegment, point: PathSegment['start'], progresses: BigNumber[]): void => {
  if (!segment.containsPoint(point)) {
    return
  }

  const progress = segment.getProgressAtPoint(point)
  if (isDefined(progress)) {
    progresses.push(progress)
  }
}

const doBoundsOverlap = (first: RectSchema, second: RectSchema): boolean => {
  const firstMaxX = first.x.plus(first.width)
  const firstMaxY = first.y.plus(first.height)
  const secondMaxX = second.x.plus(second.width)
  const secondMaxY = second.y.plus(second.height)

  return !(
    firstMaxX.plus(EPSILON).isLessThan(second.x) ||
    secondMaxX.plus(EPSILON).isLessThan(first.x) ||
    firstMaxY.plus(EPSILON).isLessThan(second.y) ||
    secondMaxY.plus(EPSILON).isLessThan(first.y)
  )
}
