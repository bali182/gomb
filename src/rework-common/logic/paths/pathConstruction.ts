import BigNumber from 'bignumber.js'

import { FULL_TURN, POSITION_EPSILON, QUARTER_TURN, TWO } from '../../constants/layout'
import type { PointSchema } from '../../schemas/geometry'
import type { ArcPathSegmentSchema } from '../../schemas/pathSegments'
import { isDefined } from '../../utils/isDefined'

type ArcFromCenterParams = {
  center: PointSchema
  radius: BigNumber.Value
  start: PointSchema
  sweepAngle: number
}

type ArcFromEndpointsParams = {
  start: PointSchema
  end: PointSchema
  radius: BigNumber.Value
  reversed: boolean
}

const fromCenter = ({ center, radius, start, sweepAngle }: ArcFromCenterParams): ArcPathSegmentSchema => {
  const arcRadius = new BigNumber(radius)
  const startAngle = getAngle(center, start)
  const offsetX = start.x.minus(center.x)
  const offsetY = start.y.minus(center.y)
  const quarterTurns = getQuarterTurns(sweepAngle)
  let end: PointSchema

  if (isDefined(quarterTurns)) {
    // Normalize negative and multi-turn values to one of the four quarter-turn cases.
    const normalizedTurns = ((quarterTurns % 4) + 4) % 4
    let rotatedX = offsetX
    let rotatedY = offsetY
    switch (normalizedTurns) {
      case 0:
        rotatedX = offsetX
        rotatedY = offsetY
        break
      case 1:
        rotatedX = offsetY.negated()
        rotatedY = offsetX
        break
      case 2:
        rotatedX = offsetX.negated()
        rotatedY = offsetY.negated()
        break
      case 3:
        rotatedX = offsetY
        rotatedY = offsetX.negated()
        break
    }
    end = {
      x: center.x.plus(rotatedX),
      y: center.y.plus(rotatedY),
    }
  } else {
    const cosine = Math.cos(sweepAngle)
    const sine = Math.sin(sweepAngle)
    end = {
      x: center.x.plus(offsetX.times(cosine)).minus(offsetY.times(sine)),
      y: center.y.plus(offsetX.times(sine)).plus(offsetY.times(cosine)),
    }
  }

  return {
    type: 'arc-path-segment',
    start,
    end,
    radius: arcRadius,
    reversed: sweepAngle < 0,
    center,
    startAngle,
    sweepAngle,
  }
}

const fromEndpoints = ({ start, end, radius, reversed }: ArcFromEndpointsParams): ArcPathSegmentSchema => {
  const arcRadius = new BigNumber(radius)
  const chordX = end.x.minus(start.x)
  const chordY = end.y.minus(start.y)
  const chordLength = chordX.pow(2).plus(chordY.pow(2)).sqrt()

  if (chordLength.isZero()) {
    throw new Error('Arc start and end points must differ')
  }
  if (chordLength.isGreaterThan(arcRadius.times(TWO))) {
    throw new Error('Arc radius is too small for its endpoints')
  }

  const midpoint: PointSchema = {
    x: start.x.plus(end.x).dividedBy(TWO),
    y: start.y.plus(end.y).dividedBy(TWO),
  }
  const perpendicularLength = arcRadius.pow(2).minus(chordLength.dividedBy(TWO).pow(2)).sqrt()
  const perpendicularX = chordY.negated().dividedBy(chordLength).times(perpendicularLength)
  const perpendicularY = chordX.dividedBy(chordLength).times(perpendicularLength)
  const firstCenter: PointSchema = {
    x: midpoint.x.plus(perpendicularX),
    y: midpoint.y.plus(perpendicularY),
  }
  const secondCenter: PointSchema = {
    x: midpoint.x.minus(perpendicularX),
    y: midpoint.y.minus(perpendicularY),
  }
  const center = reversed
    ? getNegativeSweepCenter(start, end, firstCenter, secondCenter)
    : getPositiveSweepCenter(start, end, firstCenter, secondCenter)
  const startAngle = getAngle(center, start)
  const endAngle = getAngle(center, end)
  const sweepAngle = reversed
    ? -getPositiveAngleDifference(endAngle, startAngle)
    : getPositiveAngleDifference(startAngle, endAngle)

  if (Math.abs(sweepAngle) > Math.PI) {
    throw new Error('Arc path commands must use the small sweep')
  }

  return {
    type: 'arc-path-segment',
    start,
    end,
    radius: arcRadius,
    reversed,
    center,
    startAngle,
    sweepAngle,
  }
}

const getQuarterTurns = (sweepAngle: number): number | undefined => {
  const quarterTurns = sweepAngle / QUARTER_TURN
  const roundedQuarterTurns = Math.round(quarterTurns)
  return Math.abs(quarterTurns - roundedQuarterTurns) <= POSITION_EPSILON ? roundedQuarterTurns : undefined
}

const getPositiveSweepCenter = (
  start: PointSchema,
  end: PointSchema,
  first: PointSchema,
  second: PointSchema,
): PointSchema => {
  const firstStartAngle = getAngle(first, start)
  const firstEndAngle = getAngle(first, end)

  return getPositiveAngleDifference(firstStartAngle, firstEndAngle) <= Math.PI ? first : second
}

const getNegativeSweepCenter = (
  start: PointSchema,
  end: PointSchema,
  first: PointSchema,
  second: PointSchema,
): PointSchema => {
  const firstStartAngle = getAngle(first, start)
  const firstEndAngle = getAngle(first, end)

  return getPositiveAngleDifference(firstEndAngle, firstStartAngle) <= Math.PI ? first : second
}

const getAngle = (center: PointSchema, point: PointSchema): number => {
  return Math.atan2(point.y.minus(center.y).toNumber(), point.x.minus(center.x).toNumber())
}

const getPositiveAngleDifference = (start: number, end: number): number => {
  const difference = (end - start) % FULL_TURN

  return difference < 0 ? difference + FULL_TURN : difference
}

export const pathConstruction = {
  arc: {
    fromCenter,
    fromEndpoints,
  },
}
