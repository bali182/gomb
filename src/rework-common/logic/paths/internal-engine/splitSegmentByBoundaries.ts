import type BigNumber from 'bignumber.js'

import { EPSILON } from '../../../constants/layout'
import type { RectSchema } from '../../../schemas/geometry'
import { isDefined } from '../../../utils/isDefined'
import type { PathSegment } from './geometry/PathSegment'

export const splitSegmentByBoundaries = (segment: PathSegment, boundaries: readonly PathSegment[]): PathSegment[] => {
  const splitProgresses: BigNumber[] = []

  for (const boundary of boundaries) {
    if (!doBoundsOverlap(segment.getBounds(), boundary.getBounds())) {
      continue
    }

    for (const intersection of segment.getIntersections(boundary)) {
      splitProgresses.push(intersection.firstProgress)
    }

    addEndpointProgress(segment, boundary.start, splitProgresses)
    addEndpointProgress(segment, boundary.end, splitProgresses)
  }

  return segment.splitAt(splitProgresses)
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
