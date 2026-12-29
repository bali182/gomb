import { HALF_TURN, QUARTER_TURN, ZERO } from '../../constants/layout'
import type { CornerRadiusSchema, RectSchema } from '../../schemas/geometry'
import type { ArcPathSegmentSchema, LinePathSegmentSchema } from '../../schemas/pathSegments'
import type { SolidPathSchema } from '../../schemas/paths'
import { isDefined } from '../../utils/isDefined'

export const rectPath = (rect: RectSchema, cornerRadius: CornerRadiusSchema): SolidPathSchema => {
  if (rect.width.isLessThanOrEqualTo(ZERO) || rect.height.isLessThanOrEqualTo(ZERO)) {
    return { type: 'solid-path', segments: [] }
  }

  const segments = [
    topSide(rect, cornerRadius),
    topRightCorner(rect, cornerRadius),
    rightSide(rect, cornerRadius),
    bottomRightCorner(rect, cornerRadius),
    bottomSide(rect, cornerRadius),
    bottomLeftCorner(rect, cornerRadius),
    leftSide(rect, cornerRadius),
    topLeftCorner(rect, cornerRadius),
  ].filter(isDefined)

  return { type: 'solid-path', segments }
}

const topSide = (rect: RectSchema, { topLeft, topRight }: CornerRadiusSchema): LinePathSegmentSchema | undefined => {
  if (rect.width.isEqualTo(topLeft.plus(topRight))) {
    return undefined
  }
  return {
    type: 'line-path-segment',
    start: { x: rect.x.plus(topLeft), y: rect.y },
    end: { x: rect.x.plus(rect.width).minus(topRight), y: rect.y },
  }
}

const rightSide = (
  rect: RectSchema,
  { topRight, bottomRight }: CornerRadiusSchema,
): LinePathSegmentSchema | undefined => {
  if (rect.height.isEqualTo(topRight.plus(bottomRight))) {
    return undefined
  }
  return {
    type: 'line-path-segment',
    start: { x: rect.x.plus(rect.width), y: rect.y.plus(topRight) },
    end: { x: rect.x.plus(rect.width), y: rect.y.plus(rect.height).minus(bottomRight) },
  }
}

const bottomSide = (
  rect: RectSchema,
  { bottomLeft, bottomRight }: CornerRadiusSchema,
): LinePathSegmentSchema | undefined => {
  if (rect.width.isEqualTo(bottomLeft.plus(bottomRight))) {
    return undefined
  }
  return {
    type: 'line-path-segment',
    start: { x: rect.x.plus(rect.width).minus(bottomRight), y: rect.y.plus(rect.height) },
    end: { x: rect.x.plus(bottomLeft), y: rect.y.plus(rect.height) },
  }
}

const leftSide = (rect: RectSchema, { topLeft, bottomLeft }: CornerRadiusSchema): LinePathSegmentSchema | undefined => {
  if (rect.height.isEqualTo(topLeft.plus(bottomLeft))) {
    return undefined
  }
  return {
    type: 'line-path-segment',
    start: { x: rect.x, y: rect.y.plus(rect.height).minus(bottomLeft) },
    end: { x: rect.x, y: rect.y.plus(topLeft) },
  }
}

const topRightCorner = (rect: RectSchema, { topRight }: CornerRadiusSchema): ArcPathSegmentSchema | undefined => {
  if (topRight.isZero()) {
    return undefined
  }
  const right = rect.x.plus(rect.width)
  return {
    type: 'arc-path-segment',
    start: { x: right.minus(topRight), y: rect.y },
    end: { x: right, y: rect.y.plus(topRight) },
    radius: topRight,
    reversed: false,
    center: { x: right.minus(topRight), y: rect.y.plus(topRight) },
    startAngle: -QUARTER_TURN,
    sweepAngle: QUARTER_TURN,
  }
}

const bottomRightCorner = (rect: RectSchema, { bottomRight }: CornerRadiusSchema): ArcPathSegmentSchema | undefined => {
  if (bottomRight.isZero()) {
    return undefined
  }
  const right = rect.x.plus(rect.width)
  const bottom = rect.y.plus(rect.height)
  return {
    type: 'arc-path-segment',
    start: { x: right, y: bottom.minus(bottomRight) },
    end: { x: right.minus(bottomRight), y: bottom },
    radius: bottomRight,
    reversed: false,
    center: { x: right.minus(bottomRight), y: bottom.minus(bottomRight) },
    startAngle: 0,
    sweepAngle: QUARTER_TURN,
  }
}

const bottomLeftCorner = (rect: RectSchema, { bottomLeft }: CornerRadiusSchema): ArcPathSegmentSchema | undefined => {
  if (bottomLeft.isZero()) {
    return undefined
  }
  const bottom = rect.y.plus(rect.height)
  return {
    type: 'arc-path-segment',
    start: { x: rect.x.plus(bottomLeft), y: bottom },
    end: { x: rect.x, y: bottom.minus(bottomLeft) },
    radius: bottomLeft,
    reversed: false,
    center: { x: rect.x.plus(bottomLeft), y: bottom.minus(bottomLeft) },
    startAngle: QUARTER_TURN,
    sweepAngle: QUARTER_TURN,
  }
}

const topLeftCorner = (rect: RectSchema, { topLeft }: CornerRadiusSchema): ArcPathSegmentSchema | undefined => {
  if (topLeft.isZero()) {
    return undefined
  }
  return {
    type: 'arc-path-segment',
    start: { x: rect.x, y: rect.y.plus(topLeft) },
    end: { x: rect.x.plus(topLeft), y: rect.y },
    radius: topLeft,
    reversed: false,
    center: { x: rect.x.plus(topLeft), y: rect.y.plus(topLeft) },
    startAngle: HALF_TURN,
    sweepAngle: QUARTER_TURN,
  }
}
