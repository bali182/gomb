import Flatten from '@flatten-js/core'

import { EPSILON } from '../../../constants/layout'
import type { BooleanEngineSchema } from '../../../schemas/booleanEngine'
import type { PointSchema } from '../../../schemas/geometry'
import type { ClosedPathSchema, CombinedPathsSchema, PathSchema } from '../../../schemas/paths'
import { clipPath } from './clipPath'
import { containsPaths } from './contains'
import { converters } from './converters'
import { intersectPaths } from './intersectPaths'
import { subtractPaths } from './subtractPaths'
import { unionPaths } from './unionPaths'

Flatten.Utils.setTolerance(EPSILON.toNumber())

const getOperandPaths = (
  operand: ClosedPathSchema | CombinedPathsSchema<ClosedPathSchema>,
): readonly ClosedPathSchema[] => {
  switch (operand.type) {
    case 'combined-paths':
      return operand.paths
    case 'solid-path':
    case 'cutout-path':
      return [operand]
  }
}

const toOperandPolygon = (operand: ClosedPathSchema | CombinedPathsSchema<ClosedPathSchema>): Flatten.Polygon => {
  switch (operand.type) {
    case 'combined-paths':
      return unionPaths(operand.paths.map(converters.toLibraryPolygon))
    case 'solid-path':
    case 'cutout-path':
      return converters.toLibraryPolygon(operand)
  }
}

const union = (paths: readonly ClosedPathSchema[]): ClosedPathSchema[] => {
  return converters.fromLibraryPolygon(unionPaths(paths.map(converters.toLibraryPolygon)))
}

const subtract = (
  source: ClosedPathSchema | CombinedPathsSchema<ClosedPathSchema>,
  toRemove: ClosedPathSchema | CombinedPathsSchema<ClosedPathSchema>,
): ClosedPathSchema[] => {
  return converters.fromLibraryPolygon(subtractPaths(toOperandPolygon(source), toOperandPolygon(toRemove)))
}

const intersect = (
  first: ClosedPathSchema | CombinedPathsSchema<ClosedPathSchema>,
  second: ClosedPathSchema | CombinedPathsSchema<ClosedPathSchema>,
): ClosedPathSchema[] => {
  return converters.fromLibraryPolygon(intersectPaths(toOperandPolygon(first), toOperandPolygon(second)))
}

const contains = (path: ClosedPathSchema | CombinedPathsSchema<ClosedPathSchema>, point: PointSchema): boolean => {
  return containsPaths(getOperandPaths(path).map(converters.toLibraryPolygon), converters.toLibraryPoint(point))
}

const clip = (path: PathSchema, clippingRegion: CombinedPathsSchema<ClosedPathSchema>): PathSchema[] => {
  return clipPath(
    converters.toPathChains(path),
    clippingRegion.paths.map((clippingPath) => {
      return converters.toLibraryPolygon(clippingPath)
    }),
  ).map(converters.fromPathChain)
}

export const engine: BooleanEngineSchema = {
  union,
  subtract,
  intersect,
  contains,
  clip,
}
