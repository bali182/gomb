import Flatten from '@flatten-js/core'

import { EPSILON } from '../../../constants/layout'
import type { BooleanPathsAdapterSchema } from '../../../schemas/booleanPathsAdapter'
import type { PointSchema } from '../../../schemas/geometry'
import type { ClosedPathSchema, CombinedPathsSchema } from '../../../schemas/paths'
import { isDefined } from '../../../utils/isDefined'
import { converters } from './converters'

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

const toUnionPolygon = (paths: readonly ClosedPathSchema[]): Flatten.Polygon => {
  let result: Flatten.Polygon | undefined

  for (const path of paths) {
    const polygon = converters.toLibraryPolygon(path)
    if (polygon.isEmpty()) {
      continue
    }

    result = isDefined(result) ? Flatten.BooleanOperations.unify(result, polygon) : polygon
  }

  return result ?? new Flatten.Polygon()
}

const toOperandPolygon = (operand: ClosedPathSchema | CombinedPathsSchema<ClosedPathSchema>): Flatten.Polygon => {
  switch (operand.type) {
    case 'combined-paths':
      return operand.paths.length === 1 ? converters.toLibraryPolygon(operand.paths[0]) : toUnionPolygon(operand.paths)
    case 'solid-path':
    case 'cutout-path':
      return converters.toLibraryPolygon(operand)
  }
}

const subtractOne = (source: Flatten.Polygon, toRemove: Flatten.Polygon): ClosedPathSchema[] => {
  if (source.isEmpty()) {
    return []
  }

  if (toRemove.isEmpty()) {
    return converters.fromLibraryPolygon(source)
  }

  return converters.fromLibraryPolygon(Flatten.BooleanOperations.subtract(source, toRemove))
}

const intersectOne = (first: Flatten.Polygon, second: Flatten.Polygon): ClosedPathSchema[] => {
  if (first.isEmpty() || second.isEmpty()) {
    return []
  }

  return converters.fromLibraryPolygon(Flatten.BooleanOperations.intersect(first, second))
}

const union = (paths: readonly ClosedPathSchema[]): ClosedPathSchema[] => {
  return converters.fromLibraryPolygon(toUnionPolygon(paths))
}

const subtract = (
  source: ClosedPathSchema | CombinedPathsSchema<ClosedPathSchema>,
  toRemove: ClosedPathSchema | CombinedPathsSchema<ClosedPathSchema>,
): ClosedPathSchema[] => {
  return subtractOne(toOperandPolygon(source), toOperandPolygon(toRemove))
}

const intersect = (
  first: ClosedPathSchema | CombinedPathsSchema<ClosedPathSchema>,
  second: ClosedPathSchema | CombinedPathsSchema<ClosedPathSchema>,
): ClosedPathSchema[] => {
  return intersectOne(toOperandPolygon(first), toOperandPolygon(second))
}

const contains = (path: ClosedPathSchema | CombinedPathsSchema<ClosedPathSchema>, point: PointSchema): boolean => {
  const libraryPoint = converters.toLibraryPoint(point)

  return getOperandPaths(path).some((operandPath) => {
    return converters.toLibraryPolygon(operandPath).contains(libraryPoint)
  })
}

export const adapter: BooleanPathsAdapterSchema = {
  union,
  subtract,
  intersect,
  contains,
}
