import { BooleanEngineSchema } from '../../../schemas/booleanEngine'
import type { PointSchema } from '../../../schemas/geometry'
import { ClosedPathSchema, CombinedPathsSchema, PathSchema } from '../../../schemas/paths'
import { clipPath } from './clipPath'
import { containsPaths } from './contains'
import { converters } from './converters'
import { intersectPaths } from './intersectPaths'
import { subtractPaths } from './subtractPaths'
import { unionPaths } from './unionPaths'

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

const union = (paths: readonly ClosedPathSchema[]): ClosedPathSchema[] => {
  return unionPaths(paths.map(converters.toFilledPath)).map(converters.fromFilledPath)
}

const subtract = (
  source: ClosedPathSchema | CombinedPathsSchema<ClosedPathSchema>,
  toRemove: ClosedPathSchema | CombinedPathsSchema<ClosedPathSchema>,
): ClosedPathSchema[] => {
  const sourcePaths = getOperandPaths(source).map(converters.toFilledPath)
  const removePaths = getOperandPaths(toRemove).map(converters.toFilledPath)

  return subtractPaths(sourcePaths, removePaths).map(converters.fromFilledPath)
}

const intersect = (
  first: ClosedPathSchema | CombinedPathsSchema<ClosedPathSchema>,
  second: ClosedPathSchema | CombinedPathsSchema<ClosedPathSchema>,
): ClosedPathSchema[] => {
  const firstPaths = getOperandPaths(first).map(converters.toFilledPath)
  const secondPaths = getOperandPaths(second).map(converters.toFilledPath)

  return intersectPaths(firstPaths, secondPaths).map(converters.fromFilledPath)
}

const contains = (path: ClosedPathSchema | CombinedPathsSchema<ClosedPathSchema>, point: PointSchema): boolean => {
  return containsPaths(
    getOperandPaths(path).map((operandPath) => {
      return converters.toFilledPath(operandPath)
    }),
    point,
  )
}

const clip = (path: PathSchema, clippingRegion: CombinedPathsSchema<ClosedPathSchema>): PathSchema[] => {
  return clipPath(
    converters.toPathChains(path),
    clippingRegion.paths.map((clippingPath) => {
      return converters.toFilledPath(clippingPath)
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
