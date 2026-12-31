import type BigNumber from 'bignumber.js'

import { EPSILON, ZERO } from '../../../constants/layout'
import { isDefined } from '../../../utils/isDefined'
import { FilledPath } from './geometry/FilledPath'
import type { PathSegment } from './geometry/PathSegment'

type MeasuredBoundary = {
  boundary: PathSegment[]
  area: BigNumber
}

export const createFilledPaths = (closedBoundaries: readonly (readonly PathSegment[])[]): FilledPath[] => {
  const boundaries = closedBoundaries.flatMap((boundary): MeasuredBoundary[] => {
    const area = getSignedArea(boundary)

    return area.abs().isGreaterThan(EPSILON) ? [{ boundary: [...boundary], area }] : []
  })
  const outlines = boundaries.filter((boundary) => {
    return boundary.area.isPositive()
  })
  const holes = boundaries.filter((boundary) => {
    return boundary.area.isNegative()
  })
  const holesByOutline = new Map<MeasuredBoundary, PathSegment[][]>()

  for (const hole of holes) {
    const firstSegment = hole.boundary[0]

    if (!isDefined(firstSegment)) {
      continue
    }

    const samplePoint = firstSegment.getLeftAndRightPoints()[0]
    let containingOutline: MeasuredBoundary | undefined

    for (const outline of outlines) {
      if (outline.area.isLessThanOrEqualTo(hole.area.abs())) {
        continue
      }

      if (!new FilledPath(outline.boundary, []).containsInterior(samplePoint)) {
        continue
      }

      if (!isDefined(containingOutline) || outline.area.isLessThan(containingOutline.area)) {
        containingOutline = outline
      }
    }

    if (!isDefined(containingOutline)) {
      throw new Error('A result hole has no containing outline.')
    }

    const assignedHoles = holesByOutline.get(containingOutline)

    if (isDefined(assignedHoles)) {
      assignedHoles.push(hole.boundary)
    } else {
      holesByOutline.set(containingOutline, [hole.boundary])
    }
  }

  return outlines.map((outline) => {
    return new FilledPath(outline.boundary, holesByOutline.get(outline) ?? [])
  })
}

const getSignedArea = (boundary: readonly PathSegment[]): BigNumber => {
  return boundary.reduce((area, segment) => {
    return area.plus(segment.getAreaContribution())
  }, ZERO)
}
