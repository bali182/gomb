import type Flatten from '@flatten-js/core'

export const containsPaths = (polygons: readonly Flatten.Polygon[], point: Flatten.Point): boolean => {
  return polygons.some((polygon) => {
    return polygon.contains(point)
  })
}
