import Flatten from '@flatten-js/core'

export const intersectPaths = (first: Flatten.Polygon, second: Flatten.Polygon): Flatten.Polygon => {
  if (first.isEmpty() || second.isEmpty()) {
    return new Flatten.Polygon()
  }

  return Flatten.BooleanOperations.intersect(first, second)
}
