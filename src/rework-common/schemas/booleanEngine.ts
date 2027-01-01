import type { PointSchema } from './geometry'
import type { ClosedPathSchema, CombinedPathsSchema, PathSchema } from './paths'

export type BooleanEngineSchema = {
  union(paths: readonly ClosedPathSchema[]): ClosedPathSchema[]

  subtract(source: ClosedPathSchema, toRemove: ClosedPathSchema): ClosedPathSchema[]
  subtract(source: CombinedPathsSchema<ClosedPathSchema>, toRemove: ClosedPathSchema): ClosedPathSchema[]
  subtract(source: ClosedPathSchema, toRemove: CombinedPathsSchema<ClosedPathSchema>): ClosedPathSchema[]
  subtract(
    source: CombinedPathsSchema<ClosedPathSchema>,
    toRemove: CombinedPathsSchema<ClosedPathSchema>,
  ): ClosedPathSchema[]

  intersect(first: ClosedPathSchema, second: ClosedPathSchema): ClosedPathSchema[]
  intersect(first: CombinedPathsSchema<ClosedPathSchema>, second: ClosedPathSchema): ClosedPathSchema[]
  intersect(first: ClosedPathSchema, second: CombinedPathsSchema<ClosedPathSchema>): ClosedPathSchema[]
  intersect(
    first: CombinedPathsSchema<ClosedPathSchema>,
    second: CombinedPathsSchema<ClosedPathSchema>,
  ): ClosedPathSchema[]

  contains(path: ClosedPathSchema, point: PointSchema): boolean
  contains(path: CombinedPathsSchema<ClosedPathSchema>, point: PointSchema): boolean

  /** Clips the given path, so we only get the sections of it, that are inside the clipping region */
  clip(path: PathSchema, clippingRegion: CombinedPathsSchema<ClosedPathSchema>): PathSchema[]
}
