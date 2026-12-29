import type { HasTypeSchema } from './common'
import type { PathSegmentSchema } from './pathSegments'

/**
 * Used for representing a higher level abstraction on SVG paths.
 *
 * Used for interfacing with an underlying library, kept purposefully thin, and tries to be flexible enough,
 * so that if the current path operation library proves inflexible or buggy,
 * we can swap it without rewriting everything.
 */

export type HasPathSegmentsSchema = {
  segments: PathSegmentSchema[]
}

export type HasHolePathSegmentsSchema = {
  holes: SolidPathSchema[]
}

/** Non-closed path. */
export type OpenPathSchema = HasTypeSchema<'open-path'> & HasPathSegmentsSchema

/** A solid closed path. Can be used as a cutout (hole) path for other closed paths. */
export type SolidPathSchema = HasTypeSchema<'solid-path'> & HasPathSegmentsSchema

/** A closed path with holes */
export type CutoutPathSchema = HasTypeSchema<'cutout-path'> & HasPathSegmentsSchema & HasHolePathSegmentsSchema

export type ClosedPathSchema = SolidPathSchema | CutoutPathSchema

export type PathSchema = OpenPathSchema | ClosedPathSchema | CutoutPathSchema
