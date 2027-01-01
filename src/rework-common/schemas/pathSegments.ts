import type BigNumber from 'bignumber.js'

import type { HasTypeSchema } from './common'
import type { PointSchema } from './geometry'

/**
 * Used for representing a higher level abstraction on SVG paths.
 *
 * Used for interfacing with an underlying library, kept purposefully thin, and tries to be flexible enough,
 * so that if the current path operation library proves inflexible or buggy,
 * we can swap it without rewriting everything.
 */

/** A straight path segment */
export type LinePathSegmentSchema = HasTypeSchema<'line-path-segment'> & {
  start: PointSchema
  end: PointSchema
}

/** An arc (part of a circle) path segment */
export type ArcPathSegmentSchema = HasTypeSchema<'arc-path-segment'> & {
  // TODO what the fuck are these fields
  start: PointSchema
  end: PointSchema
  radius: BigNumber
  reversed: boolean
  center: PointSchema
  startAngle: number
  sweepAngle: number
}

export type PathSegmentSchema = LinePathSegmentSchema | ArcPathSegmentSchema

/* TODO what the fuck is this?? Needed? */
export type PathSegmentIntersectionSchema = {
  firstProgress: BigNumber
  secondProgress: BigNumber
  point: PointSchema
}
