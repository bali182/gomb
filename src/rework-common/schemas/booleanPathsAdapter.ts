import { PointSchema } from './geometry'
import type { ClosedPathSchema, CombinedPathsSchema } from './paths'

export type BooleanPathsAdapterSchema = {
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
}
