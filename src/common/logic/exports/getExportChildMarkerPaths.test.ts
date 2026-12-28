import BigNumber from 'bignumber.js'
import { describe, expect, it } from 'vitest'
import { defaultStitchingSettings } from '../../defaultStates'
import type { PathSchema, RectSchema } from '../../schemas/geometry'
import type { ComputedAssemblySchema } from '../../schemas/subProject'
import { d } from '../../testData'
import { accessors } from '../../utils/accessors'
import { getComputedAssembly } from '../getComputedAssembly'
import { getPathSegments } from '../pathSegments'
import { getExportChildMarkerPaths } from './getExportChildMarkerPaths'

const rect = (x: number, y: number, width: number, height: number): RectSchema => ({
  x: new BigNumber(x),
  y: new BigNumber(y),
  width: new BigNumber(width),
  height: new BigNumber(height),
})

const createFixture = (): ComputedAssemblySchema => {
  const source = d.assembly({
    id: 'assembly',
    root: d.rootPanel({ id: 'root', width: 120, height: 100 }),
    frontFace: d.rootPanelFace({ id: 'root-front', children: ['front-panel'] }),
    backFace: d.rootPanelFace({ id: 'root-back', children: ['back-panel'] }),
    components: [d.panel({ id: 'front-panel' }), d.panel({ id: 'back-panel' })],
  })
  const computed = getComputedAssembly(source, defaultStitchingSettings)
  const accessor = accessors.computedAssembly(computed).component
  accessor.rootPanel().boundingRect = rect(10, 20, 120, 100)
  accessor.panel('front-panel').boundingRect = rect(20, 30, 30, 40)
  accessor.panel('back-panel').boundingRect = rect(30, 80, 20, 15)
  return computed
}

const lineKeys = (paths: PathSchema[]): string[] =>
  paths
    .flatMap((path) => getPathSegments(path))
    .map((segment) => {
      const start = `${segment.start.x},${segment.start.y}`
      const end = `${segment.end.x},${segment.end.y}`
      return [start, end].sort().join(':')
    })
    .sort()

const edgeKeys = (...edges: readonly [string, string][]): string[] =>
  edges.map(([start, end]) => [start, end].sort().join(':')).sort()

describe('getExportChildMarkerPaths', () => {
  it('combines front markers and reflected back markers around an offset root center', () => {
    const computed = createFixture()
    const accessor = accessors.computedAssembly(computed).component
    const snapshot = structuredClone(computed)

    expect(lineKeys(getExportChildMarkerPaths(accessor.rootPanel(), computed))).toEqual(
      [
        '20,30:50,30',
        '50,30:50,70',
        '20,70:50,70',
        '20,30:20,70',
        '110,80:90,80',
        '110,80:110,95',
        '110,95:90,95',
        '90,80:90,95',
      ].sort(),
    )
    expect(computed).toEqual(snapshot)
  })

  it('draws coincident markers from opposite faces only once', () => {
    const computed = createFixture()
    const accessor = accessors.computedAssembly(computed).component
    accessor.panel('back-panel').boundingRect = rect(90, 30, 30, 40)

    expect(lineKeys(getExportChildMarkerPaths(accessor.rootPanel(), computed))).toEqual(
      ['20,30:50,30', '50,30:50,70', '20,70:50,70', '20,30:20,70'].sort(),
    )
  })

  it('removes reflected back markers that overlap the root outline', () => {
    const computed = createFixture()
    const accessor = accessors.computedAssembly(computed).component
    accessor.rootPanelFace('root-front').children = []
    accessor.panel('back-panel').boundingRect = rect(10, 20, 20, 30)

    expect(lineKeys(getExportChildMarkerPaths(accessor.rootPanel(), computed))).toEqual(
      ['110,50:130,50', '110,20:110,50'].sort(),
    )
  })

  it('returns no markers when both faces are empty', () => {
    const computed = createFixture()
    const accessor = accessors.computedAssembly(computed).component
    accessor.rootPanelFace('root-front').children = []
    accessor.rootPanelFace('root-back').children = []

    expect(getExportChildMarkerPaths(accessor.rootPanel(), computed)).toEqual([])
  })

  it.each(['front', 'back'])('unpacks pocket clusters on the %s face', (side) => {
    const source = d.assembly({
      id: 'assembly',
      root: d.rootPanel({ id: 'root', width: 120, height: 100 }),
      frontFace: d.rootPanelFace({ id: 'root-front', children: side === 'front' ? ['cluster'] : [] }),
      backFace: d.rootPanelFace({ id: 'root-back', children: side === 'back' ? ['cluster'] : [] }),
      components: [
        d.pocketCluster({ id: 'cluster', children: ['pocket', 'front-pocket'] }),
        d.tPocket({ id: 'pocket' }),
        d.frontPocket({ id: 'front-pocket' }),
      ],
    })
    const computed = getComputedAssembly(source, defaultStitchingSettings)
    const accessor = accessors.computedAssembly(computed).component
    accessor.pocketCluster('cluster').boundingRect = rect(5, 5, 100, 90)
    accessor.tPocket('pocket').boundingRect = rect(20, 30, 30, 40)
    accessor.frontPocket('front-pocket').boundingRect = rect(20, 50, 30, 20)

    const left = side === 'front' ? 20 : 70
    const right = side === 'front' ? 50 : 100
    expect(lineKeys(getExportChildMarkerPaths(accessor.rootPanel(), computed))).toEqual(
      [
        [`${left},30`, `${right},30`].sort().join(':'),
        [`${right},30`, `${right},70`].sort().join(':'),
        [`${left},70`, `${right},70`].sort().join(':'),
        [`${left},30`, `${left},70`].sort().join(':'),
        [`${left},50`, `${right},50`].sort().join(':'),
        [`${right},50`, `${right},70`].sort().join(':'),
        [`${left},50`, `${left},70`].sort().join(':'),
      ].sort(),
    )
  })

  it('keeps panel children in their own face coordinates', () => {
    const computed = createFixture()
    const accessor = accessors.computedAssembly(computed).component
    const parent = accessor.panel('back-panel')
    parent.children = ['front-panel']
    parent.boundingRect = rect(10, 20, 100, 80)

    expect(lineKeys(getExportChildMarkerPaths(parent, computed))).toEqual(
      ['20,30:50,30', '50,30:50,70', '20,70:50,70', '20,30:20,70'].sort(),
    )
  })

  it('marks a front pocket only with its nearest physical children across nested wrappers', () => {
    const source = d.assembly({
      id: 'assembly',
      root: d.rootPanel({ id: 'root', width: 160, height: 120 }),
      frontFace: d.rootPanelFace({ id: 'root-front', children: ['outer-cluster'] }),
      components: [
        d.pocketCluster({ id: 'outer-cluster', children: ['outer-pocket'] }),
        d.frontPocket({ id: 'outer-pocket', children: ['guide'] }),
        d.guide({ id: 'guide', children: ['inner-cluster'] }),
        d.pocketCluster({ id: 'inner-cluster', children: ['inner-t', 'inner-front'] }),
        d.tPocket({ id: 'inner-t' }),
        d.frontPocket({ id: 'inner-front' }),
      ],
    })
    const computed = getComputedAssembly(source, defaultStitchingSettings)
    const accessor = accessors.computedAssembly(computed).component
    accessor.rootPanel().boundingRect = rect(0, 0, 160, 120)
    accessor.frontPocket('outer-pocket').boundingRect = rect(20, 20, 80, 60)
    accessor.tPocket('inner-t').boundingRect = rect(30, 30, 20, 20)
    accessor.frontPocket('inner-front').boundingRect = rect(30, 50, 20, 20)

    expect(lineKeys(getExportChildMarkerPaths(accessor.rootPanel(), computed))).toEqual(
      edgeKeys(['20,20', '100,20'], ['100,20', '100,80'], ['100,80', '20,80'], ['20,80', '20,20']),
    )
    expect(lineKeys(getExportChildMarkerPaths(accessor.frontPocket('outer-pocket'), computed))).toEqual(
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
    expect(getExportChildMarkerPaths(accessor.tPocket('inner-t'), computed)).toEqual([])
    expect(getExportChildMarkerPaths(accessor.frontPocket('inner-front'), computed)).toEqual([])
  })

  it('marks a panel with a nested physical panel but not that panel’s children', () => {
    const source = d.assembly({
      id: 'assembly',
      root: d.rootPanel({ id: 'root', width: 160, height: 120 }),
      frontFace: d.rootPanelFace({ id: 'root-front', children: ['outer-panel'] }),
      components: [
        d.panel({ id: 'outer-panel', children: ['guide'] }),
        d.guide({ id: 'guide', children: ['inner-panel'] }),
        d.panel({ id: 'inner-panel', children: ['inner-guide'] }),
        d.guide({ id: 'inner-guide', children: ['inner-cluster'] }),
        d.pocketCluster({ id: 'inner-cluster', children: ['inner-t', 'inner-front'] }),
        d.tPocket({ id: 'inner-t' }),
        d.frontPocket({ id: 'inner-front' }),
      ],
    })
    const computed = getComputedAssembly(source, defaultStitchingSettings)
    const accessor = accessors.computedAssembly(computed).component
    accessor.rootPanel().boundingRect = rect(0, 0, 160, 120)
    accessor.panel('outer-panel').boundingRect = rect(10, 10, 140, 100)
    accessor.panel('inner-panel').boundingRect = rect(20, 20, 100, 80)
    accessor.tPocket('inner-t').boundingRect = rect(30, 30, 20, 20)
    accessor.frontPocket('inner-front').boundingRect = rect(30, 50, 20, 20)

    expect(lineKeys(getExportChildMarkerPaths(accessor.panel('outer-panel'), computed))).toEqual(
      edgeKeys(['20,20', '120,20'], ['120,20', '120,100'], ['120,100', '20,100'], ['20,100', '20,20']),
    )
    expect(lineKeys(getExportChildMarkerPaths(accessor.panel('inner-panel'), computed))).toEqual(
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
  })
})
