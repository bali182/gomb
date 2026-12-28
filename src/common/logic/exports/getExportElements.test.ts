import BigNumber from 'bignumber.js'
import { describe, expect, it } from 'vitest'
import { defaultExportParams, defaultStitchingSettings } from '../../defaultStates'
import type { ExportElementSchema } from '../../schemas/export'
import { d } from '../../testData'
import { accessors } from '../../utils/accessors'
import { getComputedAssembly } from '../getComputedAssembly'
import { getPathSegments } from '../pathSegments'
import { translatePath } from '../translatePath'
import { applyExportContentSettings } from './applyExportContentSettings'
import { translateExportElement } from './exportGeometryUtils'
import { getExportElementsForComponent } from './getExportElements'

const rect = (x: number, y: number, width: number, height: number) => ({
  x: new BigNumber(x),
  y: new BigNumber(y),
  width: new BigNumber(width),
  height: new BigNumber(height),
})

const edgeKeys = (...edges: readonly [string, string][]): string[] =>
  edges.map(([start, end]) => [start, end].sort().join(':')).sort()

const rectLineKeys = (x: number, y: number, width: number, height: number): string[] => {
  const right = x + width
  const bottom = y + height
  return edgeKeys(
    [`${x},${y}`, `${right},${y}`],
    [`${right},${y}`, `${right},${bottom}`],
    [`${right},${bottom}`, `${x},${bottom}`],
    [`${x},${bottom}`, `${x},${y}`],
  )
}

const createElements = (): ExportElementSchema[] => {
  const source = d.assembly({
    id: 'assembly',
    root: d.rootPanel({ id: 'root', width: 160, height: 120 }),
    frontFace: d.rootPanelFace({ id: 'root-front', children: ['outer-cluster'] }),
    components: [
      d.pocketCluster({ id: 'outer-cluster', children: ['outer-pocket'] }),
      d.frontPocket({ id: 'outer-pocket', children: ['inner-cluster'] }),
      d.pocketCluster({ id: 'inner-cluster', children: ['inner-t', 'inner-front'] }),
      d.tPocket({ id: 'inner-t' }),
      d.frontPocket({ id: 'inner-front' }),
    ],
  })
  const computed = getComputedAssembly(source, defaultStitchingSettings)
  const component = accessors.computedAssembly(computed).component
  component.rootPanel().boundingRect = rect(0, 0, 160, 120)
  component.frontPocket('outer-pocket').boundingRect = rect(20, 20, 80, 60)
  component.tPocket('inner-t').boundingRect = rect(30, 30, 20, 20)
  component.frontPocket('inner-front').boundingRect = rect(30, 50, 20, 20)
  return getExportElementsForComponent(source, computed, 'root', defaultStitchingSettings)
}

const markerLineKeys = (element: ExportElementSchema): string[] =>
  element.childMarkerPaths
    .flatMap((path) => getPathSegments(path))
    .map((segment) => {
      const start = `${segment.start.x},${segment.start.y}`
      const end = `${segment.end.x},${segment.end.y}`
      return [start, end].sort().join(':')
    })
    .sort()

describe('export element child markers', () => {
  it('gives every physical element markers for only its nearest physical children', () => {
    const elements = createElements()
    expect(elements.map((element) => element.id)).toEqual(['root', 'outer-pocket', 'inner-t', 'inner-front'])

    const root = elements.find((element) => element.id === 'root')
    const outer = elements.find((element) => element.id === 'outer-pocket')
    const innerT = elements.find((element) => element.id === 'inner-t')
    const innerFront = elements.find((element) => element.id === 'inner-front')
    if (root?.type !== 'export-panel') {
      throw new Error('Expected the root panel in export')
    }
    if (outer?.type !== 'export-front-pocket') {
      throw new Error('Expected the outer front pocket in export')
    }
    if (innerT?.type !== 'export-t-pocket') {
      throw new Error('Expected the inner T-pocket in export')
    }
    if (innerFront?.type !== 'export-front-pocket') {
      throw new Error('Expected the inner front pocket in export')
    }

    expect(root.childMarkerPaths).toHaveLength(4)
    expect(markerLineKeys(root)).toEqual(rectLineKeys(20, 20, 80, 60))
    expect(outer.childMarkerPaths).toHaveLength(7)
    expect(markerLineKeys(outer)).toEqual(
      edgeKeys(
        ['30,30', '50,30'],
        ['50,30', '50,50'],
        ['50,50', '30,50'],
        ['30,50', '30,30'],
        ['50,50', '50,70'],
        ['50,70', '30,70'],
        ['30,70', '30,50'],
      ),
    )
    expect(innerT.childMarkerPaths).toEqual([])
    expect(innerFront.childMarkerPaths).toEqual([])
  })

  it('lets the marker setting hide or keep markers on every owner', () => {
    const elements = createElements()
    const enabled = applyExportContentSettings(elements, { ...defaultExportParams, childMarkers: true })
    const disabled = applyExportContentSettings(elements, { ...defaultExportParams, childMarkers: false })

    expect(enabled.map((element) => element.childMarkerPaths)).toEqual(
      elements.map((element) => element.childMarkerPaths),
    )
    expect(enabled[1].childMarkerPaths.length).toBeGreaterThan(0)
    expect(disabled.every((element) => element.childMarkerPaths.length === 0)).toBe(true)
  })

  it('translates front pocket markers without changing the source element', () => {
    const outer = createElements().find((element) => element.id === 'outer-pocket')
    if (outer?.type !== 'export-front-pocket') {
      throw new Error('Expected the outer front pocket in export')
    }
    const original = structuredClone(outer)
    const translation = { x: new BigNumber(7), y: new BigNumber(-3) }
    const translated = translateExportElement(outer, translation)

    if (translated.type !== 'export-front-pocket') {
      throw new Error('Expected a translated front pocket')
    }
    expect(translated.childMarkerPaths).toEqual(outer.childMarkerPaths.map((path) => translatePath(path, translation)))
    expect(outer).toEqual(original)
  })
})
