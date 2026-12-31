import BigNumber from 'bignumber.js'

import { EPSILON, FULL_TURN, ONE, ZERO } from '../../../constants/layout'
import type { PointSchema } from '../../../schemas/geometry'
import { isDefined } from '../../../utils/isDefined'
import type { PathSegment } from './geometry/PathSegment'

export const joinBoundarySegments = (segments: readonly PathSegment[]): PathSegment[][] => {
  const outgoing = new Map<string, PathSegment[]>()

  for (const segment of segments) {
    const pointId = getPointId(segment.start)
    const candidates = outgoing.get(pointId)

    if (isDefined(candidates)) {
      candidates.push(segment)
    } else {
      outgoing.set(pointId, [segment])
    }
  }

  const nextBySegment = new Map<PathSegment, PathSegment>()

  for (const segment of segments) {
    const candidates = outgoing.get(getPointId(segment.end))

    if (!isDefined(candidates)) {
      throw new Error('A result boundary segment has no continuation.')
    }

    nextBySegment.set(segment, getNextSegment(segment, candidates))
  }

  const unused = new Set(segments)
  const boundaries: PathSegment[][] = []

  for (const start of segments) {
    if (!unused.has(start)) {
      continue
    }

    const boundary: PathSegment[] = []
    let current = start

    for (;;) {
      boundary.push(current)
      unused.delete(current)

      const next = nextBySegment.get(current)
      if (!isDefined(next)) {
        throw new Error('A result boundary segment has no continuation.')
      }

      if (next === start) {
        break
      }

      if (!unused.has(next)) {
        throw new Error('A result boundary continuation does not close.')
      }

      current = next
    }

    boundaries.push(boundary)
  }

  return boundaries
}

const getNextSegment = (segment: PathSegment, candidates: readonly PathSegment[]): PathSegment => {
  const incoming = segment.getTangentAt(ONE)
  const reverseAngle = Math.atan2(-incoming.y.toNumber(), -incoming.x.toNumber())
  let best = candidates[0]
  let bestTurn = getClockwiseTurn(reverseAngle, getTangentAngle(best, ZERO))
  let bestMidpointTurn = getMidpointTurn(best, reverseAngle)

  for (let index = 1; index < candidates.length; index += 1) {
    const candidate = candidates[index]
    const turn = getClockwiseTurn(reverseAngle, getTangentAngle(candidate, ZERO))
    const midpointTurn = getMidpointTurn(candidate, reverseAngle)
    const turnValue = new BigNumber(turn)
    const bestTurnValue = new BigNumber(bestTurn)
    const midpointTurnValue = new BigNumber(midpointTurn)
    const bestMidpointTurnValue = new BigNumber(bestMidpointTurn)
    const hasSmallerTurn = turnValue.isLessThan(bestTurnValue.minus(EPSILON))
    const hasSameTurn = turnValue.minus(bestTurnValue).abs().isLessThanOrEqualTo(EPSILON)

    if (hasSmallerTurn || (hasSameTurn && midpointTurnValue.isLessThan(bestMidpointTurnValue.minus(EPSILON)))) {
      best = candidate
      bestTurn = turn
      bestMidpointTurn = midpointTurn
    }
  }

  return best
}

const getTangentAngle = (segment: PathSegment, progress: BigNumber): number => {
  const tangent = segment.getTangentAt(progress)
  return Math.atan2(tangent.y.toNumber(), tangent.x.toNumber())
}

const getMidpointTurn = (segment: PathSegment, reverseAngle: number): number => {
  const midpoint = segment.getPointAt(new BigNumber(0.5))
  const midpointAngle = Math.atan2(
    midpoint.y.minus(segment.start.y).toNumber(),
    midpoint.x.minus(segment.start.x).toNumber(),
  )

  return getClockwiseTurn(reverseAngle, midpointAngle)
}

const getClockwiseTurn = (fromAngle: number, toAngle: number): number => {
  return (fromAngle - toAngle + FULL_TURN) % FULL_TURN
}

const getPointId = (point: PointSchema): string => {
  return `${getCoordinateId(point.x)}:${getCoordinateId(point.y)}`
}

const getCoordinateId = (value: BigNumber): string => {
  return value.dividedBy(EPSILON).integerValue(BigNumber.ROUND_HALF_UP).toString()
}
