import Flatten from '@flatten-js/core'

import { isDefined } from '../../../utils/isDefined'

export const clipPath = (
  pathChains: readonly Flatten.Multiline[],
  clippingPolygons: readonly Flatten.Polygon[],
): Flatten.Multiline[] => {
  const validClippingPolygons = clippingPolygons.filter((polygon) => {
    return !polygon.isEmpty()
  })

  return pathChains.flatMap((pathChain) => {
    return clipChain(pathChain, validClippingPolygons)
  })
}

const clipChain = (pathChain: Flatten.Multiline, clippingPolygons: readonly Flatten.Polygon[]): Flatten.Multiline[] => {
  if (pathChain.edges.length === 0) {
    return []
  }

  const multiline = pathChain.clone()
  const intersections = clippingPolygons.flatMap((clippingPolygon) => {
    return multiline.intersect(clippingPolygon)
  })

  multiline.split(intersections)

  const clippedChains: Flatten.Multiline[] = []
  let currentShapes: (Flatten.Segment | Flatten.Arc)[] = []

  for (const edge of multiline.edges) {
    const shape = edge.shape
    if (!(shape instanceof Flatten.Segment) && !(shape instanceof Flatten.Arc)) {
      continue
    }

    const inside = clippingPolygons.some((clippingPolygon) => {
      return clippingPolygon.contains(shape.middle())
    })
    if (!inside) {
      continue
    }

    const previous = currentShapes[currentShapes.length - 1]
    if (isDefined(previous) && (previous.end.x !== shape.start.x || previous.end.y !== shape.start.y)) {
      clippedChains.push(new Flatten.Multiline(currentShapes))
      currentShapes = []
    }

    currentShapes.push(shape)
  }

  if (currentShapes.length > 0) {
    clippedChains.push(new Flatten.Multiline(currentShapes))
  }

  return clippedChains
}
