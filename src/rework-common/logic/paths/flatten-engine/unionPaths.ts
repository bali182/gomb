import Flatten from '@flatten-js/core'

import { isDefined } from '../../../utils/isDefined'

export const unionPaths = (polygons: readonly Flatten.Polygon[]): Flatten.Polygon => {
  let result: Flatten.Polygon | undefined

  for (const polygon of polygons) {
    if (polygon.isEmpty()) {
      continue
    }

    result = isDefined(result) ? Flatten.BooleanOperations.unify(result, polygon) : polygon
  }

  return result ?? new Flatten.Polygon()
}
