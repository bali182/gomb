import { HALF } from '../../../constants/layout'
import { isDefined } from '../../../utils/isDefined'
import { points } from '../../../utils/points'
import { containsPaths } from './contains'
import type { FilledPath } from './geometry/FilledPath'
import type { PathSegment } from './geometry/PathSegment'
import { getBoundarySegments } from './getBoundarySegments'
import { splitSegmentByBoundaries } from './splitSegmentByBoundaries'

export const clipPath = (
  pathChains: readonly (readonly PathSegment[])[],
  clippingPaths: readonly FilledPath[],
): PathSegment[][] => {
  const clippingSegments = getBoundarySegments(clippingPaths)

  return pathChains.flatMap((pathChain) => {
    const clippedSegments = pathChain.flatMap((segment) => {
      return clipSegment(segment, clippingPaths, clippingSegments)
    })

    return getConnectedSegmentChains(clippedSegments)
  })
}

const clipSegment = (
  segment: PathSegment,
  clippingPaths: readonly FilledPath[],
  clippingSegments: readonly PathSegment[],
): PathSegment[] => {
  return splitSegmentByBoundaries(segment, clippingSegments).filter((piece) => {
    return containsPaths(clippingPaths, piece.getPointAt(HALF))
  })
}

const getConnectedSegmentChains = (segments: readonly PathSegment[]): PathSegment[][] => {
  const chains: PathSegment[][] = []
  let currentChain: PathSegment[] = []

  for (const segment of segments) {
    const previous = currentChain[currentChain.length - 1]
    if (isDefined(previous) && !points.equals(previous.end, segment.start)) {
      chains.push(currentChain)
      currentChain = []
    }
    currentChain.push(segment)
  }

  if (currentChain.length > 0) {
    chains.push(currentChain)
  }

  return chains
}
