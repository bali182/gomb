import Flatten from '@flatten-js/core'

export const subtractPaths = (source: Flatten.Polygon, toRemove: Flatten.Polygon): Flatten.Polygon => {
  if (source.isEmpty()) {
    return new Flatten.Polygon()
  }

  if (toRemove.isEmpty()) {
    return source
  }

  return Flatten.BooleanOperations.subtract(source, toRemove)
}
