import BigNumber from 'bignumber.js'
import { describe, expect, it } from 'vitest'
import { getPatchedAssembly } from '../component-patches/getPatchedAssembly'
import { POSITION_EPSILON } from '../constants/layout'
import { defaultExportParams, defaultStitchingSettings } from '../defaultStates'
import type { PocketOrientationSchema } from '../schemas/components'
import type { PocketItemSchema } from '../schemas/pocketItem'
import type { OpticalIllusionPocketOpeningSchema, SlantedPocketOpeningSchema } from '../schemas/pocketOpening'
import type { AssemblySchema } from '../schemas/subProject'
import { d } from '../testData'
import { accessors } from '../utils/accessors'
import { applyExportContentSettings } from './exports/applyExportContentSettings'
import { getExportElementsForComponent } from './exports/getExportElements'
import { getComputedAssembly } from './getComputedAssembly'
import { isPointInClosedPath } from './isPointInClosedPath'
import { getClosedPathLoops, getPathSegments } from './pathSegments'

describe.each<PocketOrientationSchema>(['up', 'right', 'down', 'left'])(
  'physical pocket components: %s',
  (orientation) => {
    const vertical = orientation === 'up' || orientation === 'down'
    it('keeps material when optical opening insets request the entire width', () => {
      const opening: OpticalIllusionPocketOpeningSchema = {
        id: 'opening',
        name: 'Opening',
        type: 'optical-illusion',
        illusionSide: 'start',
        illusionStartInset: 100,
        illusionEndInset: 0,
        illusionLeadingRadius: 0,
        illusionTrailingRadius: 0,
      }
      const front = d.frontPocket({ id: 'front', openingId: opening.id })
      const cluster = d.pocketCluster({ id: 'cluster', orientation, children: [front.id], pocketStep: 80 })
      const root = d.rootPanel({
        id: 'root',
        width: vertical ? 100 : 80,
        height: vertical ? 80 : 100,
      })
      const source = d.assembly({
        frontFace: d.rootPanelFace({ id: 'root-front', children: [cluster.id] }),
        id: 'sub',
        root,
        components: [cluster, front],
        pocketOpenings: [opening],
      })
      const snapshot = structuredClone(source)
      const computed = accessors.computedAssembly(getComputedAssembly(source, defaultStitchingSettings))
      const path = computed.component.frontPocket(front.id).path
      const area = getClosedPathLoops(path)
        .flat()
        .reduce(
          (sum, segment) => sum.plus(segment.start.x.times(segment.end.y).minus(segment.end.x.times(segment.start.y))),
          new BigNumber(0),
        )
        .abs()
        .dividedBy(2)
      expect(area.gt(0)).toBe(true)
      expect(computed.component.pocketCluster(cluster.id).path.commands.length).toBeGreaterThan(0)
      expect(source).toEqual(snapshot)
    })

    const fixture = (offset = 15) => {
      const opening: SlantedPocketOpeningSchema = {
        id: 'opening',
        name: 'Opening',
        type: 'slanted',
        slantOffset: offset,
        slantSide: 'end',
      }
      const pockets = [
        d.tPocket({ id: 't1', openingId: opening.id, tPocketTabWidth: 10, tPocketTaper: 35 }),
        d.tPocket({ id: 't2', openingId: opening.id }),
        d.frontPocket({ id: 'front', openingId: opening.id }),
      ]
      const cluster = d.pocketCluster({
        id: 'cluster',
        orientation,
        pocketStep: 20,
        children: pockets.map((pocket) => pocket.id),
      })
      const root = d.rootPanel({
        id: 'root',
        width: vertical ? 100 : 130,
        height: vertical ? 130 : 100,
      })
      const assembly = d.assembly({
        frontFace: d.rootPanelFace({ id: 'root-front', children: [cluster.id] }),
        id: 'sub',
        root,
        components: [cluster, ...pockets],
        pocketOpenings: [opening],
        stitchLines: [
          d.tPocketStitchLine({ id: 'bottom', targetId: 't1', targetType: 'component', stitchMargin: 15 }),
          d.componentBoundsStitchLine({ id: 'border', targetId: 'cluster', targetType: 'component' }),
        ],
      })
      return { cluster, pockets, assembly }
    }
    it('registers pockets under their own IDs, preserves allocation and clips their own stitching', () => {
      const { cluster, assembly } = fixture()
      const before = structuredClone(assembly)
      const computed = getComputedAssembly(assembly, defaultStitchingSettings)
      const accessor = accessors.computedAssembly(computed)
      const result = accessor.component.pocketCluster(cluster.id)
      expect(result.children).toEqual(['t1', 't2', 'front'])
      result.children.forEach((pocketId, index) => {
        const pocket = accessor.component.pocket(pocketId)
        expect(pocket.componentId).toBe(pocketId)
        expect((vertical ? pocket.boundingRect.height : pocket.boundingRect.width).toNumber()).toBe(90)
        expect((vertical ? pocket.boundingRect.y : pocket.boundingRect.x).toNumber()).toBe(
          (orientation === 'up' || orientation === 'left' ? index : 2 - index) * 20,
        )
        expect(getClosedPathLoops(pocket.path)).toHaveLength(1)
      })
      expect(computed.stitchLines.bottom.routes).toHaveLength(1)
      expect(computed.stitchLines.border.type).toBe('component-bounds-stitch-line')
      const elements = applyExportContentSettings(
        getExportElementsForComponent(assembly, computed, 'cluster', defaultStitchingSettings),
        { ...defaultExportParams },
      )
      expect(elements.map((element) => element.id)).toEqual(['t1', 't2', 'front'])
      expect(elements[0].stitchLines.some((line) => line.stitchLine.id === 'bottom')).toBe(true)
      expect(
        elements.slice(1).every((element) => !element.stitchLines.some((line) => line.stitchLine.id === 'bottom')),
      ).toBe(true)
      expect(assembly).toEqual(before)
    })
    it('keeps the cluster border on every physically crossed pocket', () => {
      const { assembly } = fixture()
      const computed = getComputedAssembly(assembly, defaultStitchingSettings)
      const elements = applyExportContentSettings(
        getExportElementsForComponent(assembly, computed, 'cluster', defaultStitchingSettings),
        { ...defaultExportParams },
      )
      expect(elements).toHaveLength(3)
      for (const element of elements) {
        expect(element.stitchLines.some((line) => line.stitchLine.id === 'border')).toBe(true)
      }
    })
    it.each(['ID-2', 'HUF'] as const)(
      'computes each pocket item from its own configuration with %s in front',
      (itemId) => {
        const { assembly } = fixture()
        const source = accessors.assembly(assembly)
        const changed: AssemblySchema = {
          ...assembly,
          pocketItems: {
            card: {
              type: 'pocket-item',
              id: 'card',
              name: 'Card',
              width: 85.6,
              height: 53.98,
              topLeftRadius: 3.18,
              topRightRadius: 3.18,
              bottomLeftRadius: 3.18,
              bottomRightRadius: 3.18,
            },
            frontItem: {
              type: 'pocket-item',
              id: 'frontItem',
              name: itemId,
              width: itemId === 'HUF' ? 70 : 74,
              height: itemId === 'HUF' ? 154 : 105,
              topLeftRadius: 0,
              topRightRadius: 0,
              bottomLeftRadius: 0,
              bottomRightRadius: 0,
            },
          } satisfies Record<string, PocketItemSchema>,
          components: {
            ...assembly.components,
            t1: {
              ...source.component.tPocket('t1'),
              itemIds: ['card'],
              itemCrossAxisOffset: 3,
            },
            front: {
              ...source.component.frontPocket('front'),
              itemIds: ['frontItem'],
              itemOpeningOffset: 7,
            },
          },
        }
        const computed = accessors.computedAssembly(getComputedAssembly(changed, defaultStitchingSettings))
        const t = computed.component.tPocket('t1')
        const front = computed.component.frontPocket('front')
        expect(t.items[0].item.id).toBe('card')
        expect(computed.component.tPocket('t2').items).toEqual([])
        expect(front.items[0].item.name).toBe(itemId)
        expect(t.items[0].boundingRect.width.toNumber()).toBe(85.6)
        expect(front.items[0].boundingRect.width.toNumber()).toBe(itemId === 'HUF' ? 70 : 74)
        expect(t.items[0].boundingRect).not.toEqual(front.items[0].boundingRect)
      },
    )
    it('stores independent opening bounds under each pocket component', () => {
      const { assembly } = fixture(1000)
      const computed = getComputedAssembly(assembly, defaultStitchingSettings)
      expect(computed.limits.components.t1).toMatchObject({
        type: 't-pocket',
        opening: { type: 'slanted', slantOffset: { max: { value: new BigNumber(70) } } },
      })
      expect(computed.limits.components.front).toMatchObject({
        type: 'front-pocket',
        opening: { type: 'slanted', slantOffset: { max: { value: new BigNumber(90) } } },
      })
      const accessor = accessors.computedAssembly(computed)
      const cluster = accessor.component.pocketCluster('cluster')
      for (const pocketId of cluster.children) {
        const pocket = accessor.component.pocket(pocketId)
        for (const segment of getPathSegments(pocket.path)) {
          expect(segment.start.x.isFinite() && segment.start.y.isFinite()).toBe(true)
        }
      }
    })
    it('bounds step and each T-pocket shape independently', () => {
      const { assembly } = fixture()
      const source = accessors.assembly(assembly)
      const changed: AssemblySchema = {
        ...assembly,
        components: {
          ...assembly.components,
          cluster: { ...source.component.pocketCluster('cluster'), pocketStep: 500 },
          t1: { ...source.component.tPocket('t1'), tPocketTabWidth: 500, tPocketTaper: 500 },
        },
      }
      const computed = getComputedAssembly(changed, defaultStitchingSettings)
      expect(computed.limits.components.cluster).toMatchObject({
        pocketStep: { max: { value: new BigNumber(130).dividedBy(3) } },
      })
      expect(computed.limits.components.t1).toMatchObject({
        tPocketTabWidth: { max: { value: new BigNumber(50).minus(POSITION_EPSILON) } },
        tPocketTaper: { max: { value: new BigNumber(50).minus(POSITION_EPSILON) } },
      })
    })
    it.each([
      { parentRadius: 12, clusterRadius: 0, frontRadius: 0, expectedCluster: 12, expectedFront: 12 },
      { parentRadius: 12, clusterRadius: 20, frontRadius: 0, expectedCluster: 20, expectedFront: 20 },
      { parentRadius: 12, clusterRadius: 20, frontRadius: 30, expectedCluster: 20, expectedFront: 30 },
      { parentRadius: 0, clusterRadius: 20, frontRadius: 0, expectedCluster: 20, expectedFront: 20 },
    ])(
      'inherits radii from parent $parentRadius through cluster $clusterRadius to front $frontRadius',
      ({ parentRadius, clusterRadius, frontRadius, expectedCluster, expectedFront }) => {
        const { assembly } = fixture(1)
        const source = accessors.assembly(assembly)
        const root = source.component.rootPanel()
        const changed: AssemblySchema = {
          ...assembly,
          components: {
            ...assembly.components,
            root: {
              ...root,
              topLeftRadius: parentRadius,
              topRightRadius: parentRadius,
              bottomLeftRadius: parentRadius,
              bottomRightRadius: parentRadius,
            },
            cluster: {
              ...source.component.pocketCluster('cluster'),
              topLeftRadius: clusterRadius,
              topRightRadius: clusterRadius,
              bottomLeftRadius: clusterRadius,
              bottomRightRadius: clusterRadius,
            },
            front: {
              ...source.component.frontPocket('front'),
              topLeftRadius: frontRadius,
              topRightRadius: frontRadius,
              bottomLeftRadius: frontRadius,
              bottomRightRadius: frontRadius,
            },
          },
          stitchLines: assembly.stitchLines.map((stitchLine) =>
            stitchLine.id === 'border' ? { ...stitchLine, stitchMargin: 2, autoCornerRadius: true } : stitchLine,
          ),
        }
        const before = structuredClone(changed)
        const computed = getComputedAssembly(changed, defaultStitchingSettings)
        const accessor = accessors.computedAssembly(computed)
        const cluster = accessor.component.pocketCluster('cluster')
        const front = accessor.component.frontPocket('front')
        const border = accessor.stitchLine.bounds('border')
        const expected =
          orientation === 'up'
            ? ['bottomLeft', 'bottomRight']
            : orientation === 'down'
              ? ['topLeft', 'topRight']
              : orientation === 'left'
                ? ['topRight', 'bottomRight']
                : ['topLeft', 'bottomLeft']
        for (const [corner, radius] of Object.entries(front.cornerRadius)) {
          expect(radius.toNumber()).toBe(expected.includes(corner) ? expectedFront : 0)
        }
        for (const [corner, radius] of Object.entries(cluster.cornerRadius)) {
          expect(radius.toNumber()).toBe(expected.includes(corner) ? expectedCluster : 0)
        }
        for (const [corner, radius] of Object.entries(border.autoComputedCornerRadius)) {
          expect(radius.toNumber()).toBe(expected.includes(corner) ? expectedCluster - 2 : 0)
        }
        expect(changed).toEqual(before)
      },
    )
    it('lays out normal children inside the front pocket', () => {
      const { assembly } = fixture()
      const front = accessors.assembly(assembly).component.frontPocket('front')
      const child = d.panel({ id: 'child' })
      const changed: AssemblySchema = {
        ...assembly,
        components: { ...assembly.components, front: { ...front, children: [child.id] }, child },
      }
      const computed = getComputedAssembly(changed, defaultStitchingSettings)
      const parent = accessors.computedAssembly(computed).component.frontPocket('front')
      expect(computed.components.child.boundingRect).toEqual(parent.boundingRect)
      expect(parent.children).toEqual(['child'])
    })
  },
)
describe('invalid pocket states and patchers', () => {
  it('builds the cluster selection contour from the cut pocket contours', () => {
    const cluster = d.pocketCluster({ id: 'cluster', children: ['front'] })
    const source = d.assembly({
      frontFace: d.rootPanelFace({ id: 'root-front', children: ['cluster'] }),
      id: 'sub',
      root: d.rootPanel({ id: 'root', width: 100, height: 100 }),
      components: [cluster, d.frontPocket({ id: 'front' })],
      holes: [d.hole({ id: 'hole', componentId: 'front', width: 10, height: 10 })],
    })
    const computed = getComputedAssembly(source, defaultStitchingSettings)
    const center = { x: new BigNumber(50), y: new BigNumber(50) }
    expect(isPointInClosedPath(center, computed.components.front.path)).toBe(false)
    expect(isPointInClosedPath(center, computed.components.cluster.path)).toBe(false)
  })
  it('supports empty and frontless clusters without throwing', () => {
    for (const children of [[], ['t']]) {
      const cluster = d.pocketCluster({ id: 'cluster', children })
      const source = d.assembly({
        frontFace: d.rootPanelFace({ id: 'root-front', children: ['cluster'] }),
        id: 'sub',
        root: d.rootPanel({ id: 'root' }),
        components: [cluster, d.tPocket({ id: 't' })],
      })
      const computed = getComputedAssembly(source, defaultStitchingSettings)
      expect(accessors.computedAssembly(computed).component.pocketCluster('cluster').children.length).toBe(
        children.length,
      )
    }
  })
  it('removes forbidden T-pocket descendants, cluster holes and unsupported stitching separately', () => {
    const t = d.tPocket({ id: 't', children: ['zombie'] })
    const front = d.frontPocket({ id: 'front' })
    const zombie = d.panel({ id: 'zombie', children: ['nested'] })
    const cluster = d.pocketCluster({ id: 'cluster', children: ['t', 'front'] })
    const source = d.assembly({
      frontFace: d.rootPanelFace({ id: 'root-front', children: ['cluster'] }),
      id: 'sub',
      root: d.rootPanel({ id: 'root' }),
      components: [cluster, t, front, zombie, d.panel({ id: 'nested' })],
      holes: [
        d.hole({ id: 'cluster-hole', componentId: 'cluster' }),
        d.hole({ id: 'zombie-hole', componentId: 'zombie' }),
      ],
      stitchLines: [
        d.componentBoundsStitchLine({ id: 'front-line', targetId: 'front', targetType: 'component' }),
        d.tPocketStitchLine({ id: 'invalid', targetId: 'front', targetType: 'component' }),
        d.componentBoundsStitchLine({ id: 'orphan', targetId: 'zombie', targetType: 'component' }),
      ],
    })
    const computed = getComputedAssembly(source, defaultStitchingSettings)
    expect(computed.components.zombie).toBeUndefined()
    expect(computed.holes).toEqual({})
    const patched = getPatchedAssembly(source, computed)
    expect(patched.components.zombie).toBeUndefined()
    expect(patched.components.nested).toBeUndefined()
    expect(accessors.assembly(patched).component.childIds('t')).toEqual([])
    expect(patched.holes).toEqual([])
    expect(patched.stitchLines.map((line) => line.id)).toEqual(['front-line'])
    expect(computed.stitchLines['front-line'].routes.length).toBeGreaterThan(0)
  })
})
