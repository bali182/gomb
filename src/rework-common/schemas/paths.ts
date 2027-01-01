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
  readonly segments: PathSegmentSchema[]
}

export type HasHolePathSegmentsSchema = {
  readonly holes: SolidPathSchema[]
}

export type HasPathsSchema<T extends PathSchema> = {
  readonly paths: T[]
}

/** Non-closed path. */
export type OpenPathSchema = HasTypeSchema<'open-path'> & HasPathSegmentsSchema

/** A solid closed path. Can be used as a cutout (hole) path for other closed paths. */
export type SolidPathSchema = HasTypeSchema<'solid-path'> & HasPathSegmentsSchema

/** A closed path with holes */
export type CutoutPathSchema = HasTypeSchema<'cutout-path'> & HasPathSegmentsSchema & HasHolePathSegmentsSchema

export type ClosedPathSchema = SolidPathSchema | CutoutPathSchema

export type PathSchema = OpenPathSchema | ClosedPathSchema | CutoutPathSchema

/** Represents a geometric concept that is composed by multiple shapes. Example: A panel cut in half by a hole. */
export type CombinedPathsSchema<T extends PathSchema> = HasTypeSchema<'combined-paths'> & HasPathsSchema<T>
