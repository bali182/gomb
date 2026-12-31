import Flatten from '@flatten-js/core'

import { POSITION_EPSILON } from '../../constants/layout'
import type { BooleanPathsAdapterSchema } from '../../schemas/booleanPathsAdapter'
import type { ClosedPathSchema, CombinedPathsSchema } from '../../schemas/paths'
import { isDefined } from '../../utils/isDefined'
import { flattenConverters } from './flattenConverters'

const withFlattenTolerance = <T>(operation: () => T): T => {
  const tolerance = Flatten.Utils.getTolerance()
  Flatten.Utils.setTolerance(POSITION_EPSILON)
  try {
    return operation()
  } finally {
    Flatten.Utils.setTolerance(tolerance)
  }
}

const toUnionPolygon = (paths: readonly ClosedPathSchema[]): Flatten.Polygon => {
  let result: Flatten.Polygon | undefined

  for (const path of paths) {
    const polygon = flattenConverters.toLibraryPolygon(path)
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
      return operand.paths.length === 1
        ? flattenConverters.toLibraryPolygon(operand.paths[0])
        : toUnionPolygon(operand.paths)
    case 'solid-path':
    case 'cutout-path':
      return flattenConverters.toLibraryPolygon(operand)
  }
}

const subtractOne = (source: Flatten.Polygon, toRemove: Flatten.Polygon): ClosedPathSchema[] => {
  if (source.isEmpty()) {
    return []
  }

  if (toRemove.isEmpty()) {
    return flattenConverters.fromLibraryPolygon(source)
  }

  return flattenConverters.fromLibraryPolygon(Flatten.BooleanOperations.subtract(source, toRemove))
}

const intersectOne = (first: Flatten.Polygon, second: Flatten.Polygon): ClosedPathSchema[] => {
  if (first.isEmpty() || second.isEmpty()) {
    return []
  }

  return flattenConverters.fromLibraryPolygon(Flatten.BooleanOperations.intersect(first, second))
}

const union = (paths: readonly ClosedPathSchema[]): ClosedPathSchema[] => {
  return withFlattenTolerance(() => flattenConverters.fromLibraryPolygon(toUnionPolygon(paths)))
}

const subtract = (
  source: ClosedPathSchema | CombinedPathsSchema<ClosedPathSchema>,
  toRemove: ClosedPathSchema | CombinedPathsSchema<ClosedPathSchema>,
): ClosedPathSchema[] => {
  return withFlattenTolerance(() => subtractOne(toOperandPolygon(source), toOperandPolygon(toRemove)))
}

const intersect = (
  first: ClosedPathSchema | CombinedPathsSchema<ClosedPathSchema>,
  second: ClosedPathSchema | CombinedPathsSchema<ClosedPathSchema>,
): ClosedPathSchema[] => {
  return withFlattenTolerance(() => intersectOne(toOperandPolygon(first), toOperandPolygon(second)))
}

export const flattenAdapter: BooleanPathsAdapterSchema = {
  union,
  subtract,
  intersect,
}
