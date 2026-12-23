import BigNumber from 'bignumber.js'
import { describe, expect, it } from 'vitest'
import { narrowers } from '../../utils/narrowers'
import { createBaseOperationParams } from './testUtils'

import { ZERO_CORNER_RADIUS } from '../../constants/layout'
import { defaultStitchingSettings } from '../../defaultStates'
import { calculatePocketBoundingBox } from '../../logic/calculatePocketBoundingBox'
import { getComputedAssembly } from '../../logic/getComputedAssembly'
import { createPocketCalculator } from '../../logic/pockets/createPocketCalculator'
import type { AnchorSchema, FlipAxisSchema, HasCornerRadiusSchema } from '../../schemas/common'
import type { LayoutOrientationSchema, PocketOrientationSchema } from '../../schemas/components'
import type { PathSchema, RectSchema } from '../../schemas/geometry'
import type { HoleSchema } from '../../schemas/hole'
import type { PocketItemSchema } from '../../schemas/pocketItem'
import type {
  OpticalIllusionPocketOpeningSchema,
  PocketOpeningSchema,
  PocketOpeningSideSchema,
} from '../../schemas/pocketOpening'
import type { AssemblySchema } from '../../schemas/subProject'
import { d } from '../../testData'
import { accessors } from '../../utils/accessors'
import { isDefined } from '../../utils/isDefined'
import { flip } from './flip'

const axes: FlipAxisSchema[] = ['horizontal', 'vertical']

describe.each<LayoutOrientationSchema>(['horizontal', 'vertical'])('flip %s layout alignment', (layoutOrientation) => {
  describe.each<AnchorSchema>(['start', 'middle', 'end'])('%s', (mainAxisAnchor) => {
    it.each(axes)('mirrors alignment at every layout depth along %s', (axis) => {
      const root = d.rootPanel({ id: 'root' })
      const panel = d.panel({ id: 'panel', children: ['cluster'], layoutOrientation, mainAxisAnchor })
      const cluster = d.pocketCluster({ id: 'cluster', children: ['front'] })
      const front = d.frontPocket({ id: 'front', layoutOrientation, mainAxisAnchor })
      const original = d.assembly({
        frontFace: d.rootPanelFace({ id: 'root-front', children: ['panel'], layoutOrientation, mainAxisAnchor }),
        id: 'sp',
        root,
        components: [panel, cluster, front],
      })
      const mirrored: Record<AnchorSchema, AnchorSchema> = { start: 'end', middle: 'middle', end: 'start' }
      const result = accessors.assembly(
        flip(createBaseOperationParams(original), {
          model: accessors.assembly(original).component.rootPanelFace(root.frontFaceId),
          axis: axis,
        }).assembly,
      )
      const expected = layoutOrientation === axis ? mirrored[mainAxisAnchor] : mainAxisAnchor
      expect(result.component.rootPanelFace('root-front').mainAxisAnchor).toBe(expected)
      expect(result.component.panel('panel').mainAxisAnchor).toBe(expected)
      expect(result.component.frontPocket('front').mainAxisAnchor).toBe(expected)
      expect(
        flip(
          createBaseOperationParams(
            flip(createBaseOperationParams(original), {
              model: accessors.assembly(original).component.rootPanelFace(root.frontFaceId),
              axis: axis,
            }).assembly,
          ),
          {
            model: accessors.assembly(original).component.rootPanelFace(root.frontFaceId),
            axis: axis,
          },
        ).assembly,
      ).toEqual(original)
    })

    it.each([30, 80])('reflects the computed positions of unequal children with second size %s', (secondSize) => {
      const root = d.rootPanel({
        id: 'root',
        width: 100,
        height: 100,
      })
      const a = d.panel({ id: 'a', width: 20, height: 20, autoWidth: false, autoHeight: false })
      const b = d.panel({ id: 'b', width: secondSize, height: secondSize, autoWidth: false, autoHeight: false })
      const original = d.assembly({
        frontFace: d.rootPanelFace({
          id: 'root-front',
          children: ['a', 'b'],
          layoutOrientation,
          mainAxisAnchor,
          layoutGap: 10,
        }),
        id: 'sp',
        root,
        components: [a, b],
      })
      const before = getComputedAssembly(original, defaultStitchingSettings)
      const after = getComputedAssembly(
        flip(createBaseOperationParams(original), {
          model: accessors.assembly(original).component.rootPanelFace(root.frontFaceId),
          axis: layoutOrientation,
        }).assembly,
        defaultStitchingSettings,
      )
      const position = layoutOrientation === 'horizontal' ? 'x' : 'y'
      const size = layoutOrientation === 'horizontal' ? 'width' : 'height'
      for (const child of [a, b]) {
        const bounds = before.components[child.id].boundingRect
        expect(after.components[child.id].boundingRect[position].toNumber()).toBe(
          100 - bounds[position].toNumber() - bounds[size].toNumber(),
        )
      }
    })
  })
})

const radii: HasCornerRadiusSchema = {
  topLeftRadius: 1,
  topRightRadius: 2,
  bottomLeftRadius: 3,
  bottomRightRadius: 4,
}
const mirroredRadii: Record<FlipAxisSchema, HasCornerRadiusSchema> = {
  horizontal: { topLeftRadius: 2, topRightRadius: 1, bottomLeftRadius: 4, bottomRightRadius: 3 },
  vertical: { topLeftRadius: 3, topRightRadius: 4, bottomLeftRadius: 1, bottomRightRadius: 2 },
}

type OrientationFlipCase = {
  orientation: PocketOrientationSchema
  axis: FlipAxisSchema
  expectedOrientation: PocketOrientationSchema
  swapsEnds: boolean
}

const orientationCases: OrientationFlipCase[] = [
  { orientation: 'up', axis: 'horizontal', expectedOrientation: 'up', swapsEnds: true },
  { orientation: 'up', axis: 'vertical', expectedOrientation: 'down', swapsEnds: false },
  { orientation: 'down', axis: 'horizontal', expectedOrientation: 'down', swapsEnds: true },
  { orientation: 'down', axis: 'vertical', expectedOrientation: 'up', swapsEnds: false },
  { orientation: 'left', axis: 'horizontal', expectedOrientation: 'right', swapsEnds: false },
  { orientation: 'left', axis: 'vertical', expectedOrientation: 'left', swapsEnds: true },
  { orientation: 'right', axis: 'horizontal', expectedOrientation: 'left', swapsEnds: false },
  { orientation: 'right', axis: 'vertical', expectedOrientation: 'right', swapsEnds: true },
]

const createClusterAssembly = (orientation: PocketOrientationSchema): AssemblySchema => {
  return d.assembly({
    frontFace: d.rootPanelFace({ id: 'root-front', children: ['cluster', 'outside'] }),
    id: 'assembly',
    pocketOpenings: [
      { id: 't-opening', name: 'T opening', type: 'slanted', slantSide: 'start', slantOffset: 15 },
      { id: 'front-opening', name: 'Front opening', type: 'slanted', slantSide: 'end', slantOffset: 9 },
    ],
    root: d.rootPanel({ id: 'root', ...radii }),
    components: [
      d.pocketCluster({
        id: 'cluster',
        orientation,
        children: ['t', 'front'],
        pocketStep: 12,
        topStretch: -2,
        rightStretch: 3,
        bottomStretch: 5,
        leftStretch: 7,
      }),
      d.tPocket({
        id: 't',
        itemIds: ['card'],
        itemCrossAxisOffset: 9,
        itemOpeningOffset: 13,
        tPocketTabWidth: 10,
        tPocketTaper: 25,
        openingId: 't-opening',
      }),
      d.frontPocket({
        id: 'front',
        ...radii,
        itemIds: ['note'],
        itemCrossAxisOffset: -4,
        itemOpeningOffset: 7,
        openingId: 'front-opening',
      }),
      d.panel({ id: 'outside', ...radii }),
    ],
    stitchLines: [
      d.tPocketStitchLine({
        id: 't-stitch',
        targetType: 'component',
        targetId: 't',
        startOffset: 2,
        endOffset: 7,
        stitchDirection: 'start-to-end',
      }),
    ],
  })
}

describe.each(axes)('flip: %s', (axis) => {
  it('mirrors panel radii and signed stretch without moving the selected root within its parent', () => {
    const panel = d.panel({
      id: 'panel',
      ...radii,
      topStretch: -2,
      rightStretch: 3,
      bottomStretch: 5,
      leftStretch: 7,
      offAxisAnchor: 'start',
      color: '#123456',
      autoWidth: false,
      width: 80,
      height: 60,
    })
    const root = d.rootPanel({ id: 'root' })
    const original = d.assembly({
      frontFace: d.rootPanelFace({ id: 'root-front', children: ['panel'] }),
      id: 'sp',
      root,
      components: [panel],
    })
    const expectedStretch =
      axis === 'horizontal'
        ? { topStretch: -2, rightStretch: 7, bottomStretch: 5, leftStretch: 3 }
        : { topStretch: 5, rightStretch: 3, bottomStretch: -2, leftStretch: 7 }
    const result = flip(createBaseOperationParams(original), { model: panel, axis: axis }).assembly
    expect(result.components.panel).toEqual({
      ...panel,
      ...mirroredRadii[axis],
      ...expectedStretch,
      mainAxisAnchor: axis === panel.layoutOrientation ? 'end' : 'start',
    })
    expect(result.components.root).toBe(root)
  })

  it('preserves the shared root geometry when mirroring a face', () => {
    const root = d.rootPanel({ id: 'root', ...radii, width: 170, height: 110 })
    const original = d.assembly({
      frontFace: d.rootPanelFace({ id: root.frontFaceId, layoutGap: 6 }),
      id: 'sp',
      root,
    })
    const result = flip(createBaseOperationParams(original), {
      model: accessors.assembly(original).component.rootPanelFace(root.frontFaceId),
      axis,
    }).assembly
    expect(result.components.root).toBe(root)
    expect(result.components[root.backFaceId]).toBe(original.components[root.backFaceId])
  })

  it.each<LayoutOrientationSchema>(['horizontal', 'vertical'])(
    'mirrors %s layout order or off-axis anchors',
    (layoutOrientation) => {
      const root = d.rootPanel({ id: 'root' })
      const a = d.panel({ id: 'a', offAxisAnchor: 'start' })
      const b = d.panel({ id: 'b', offAxisAnchor: 'middle' })
      const c = d.pocketCluster({ id: 'c', offAxisAnchor: 'end' })
      const original = d.assembly({
        frontFace: d.rootPanelFace({ id: 'root-front', children: ['a', 'b', 'c'], layoutOrientation }),
        id: 'sp',
        root,
        components: [a, b, c],
      })
      const result = accessors.assembly(
        flip(createBaseOperationParams(original), {
          model: accessors.assembly(original).component.rootPanelFace(root.frontFaceId),
          axis: axis,
        }).assembly,
      )
      expect(result.component.rootPanelFace('root-front').children).toEqual(
        axis === layoutOrientation ? ['c', 'b', 'a'] : ['a', 'b', 'c'],
      )
      expect(result.component.panel('a').offAxisAnchor).toBe(axis === layoutOrientation ? 'start' : 'end')
      expect(result.component.panel('b').offAxisAnchor).toBe('middle')
      expect(result.component.pocketCluster('c').offAxisAnchor).toBe(axis === layoutOrientation ? 'end' : 'start')
    },
  )

  it('applies layout mirroring at every depth, including children of a front pocket', () => {
    const source = createClusterAssembly('up')
    const front = accessors.assembly(source).component.frontPocket('front')
    const original: AssemblySchema = {
      ...source,
      components: {
        ...source.components,
        front: { ...front, layoutOrientation: axis, children: ['panel', 'sibling'] },
        panel: d.panel({
          id: 'panel',
          children: ['grandchild'],
          layoutOrientation: axis === 'horizontal' ? 'vertical' : 'horizontal',
        }),
        sibling: d.panel({ id: 'sibling' }),
        grandchild: d.panel({ id: 'grandchild', offAxisAnchor: 'start', ...radii }),
      },
    }
    const result = accessors.assembly(flip(createBaseOperationParams(original), { model: front, axis: axis }).assembly)
    expect(result.component.frontPocket('front').children).toEqual(['sibling', 'panel'])
    expect(result.component.panel('grandchild').offAxisAnchor).toBe('end')
    expect(result.component.panel('grandchild')).toMatchObject(mirroredRadii[axis])
    expect(result.component.pocketCluster('cluster')).toBe(original.components.cluster)
  })

  it.each<{ anchor: AnchorSchema; expected: AnchorSchema }>([
    { anchor: 'start', expected: 'end' },
    { anchor: 'middle', expected: 'middle' },
    { anchor: 'end', expected: 'start' },
  ])('mirrors a $anchor-anchored hole and its own radii', ({ anchor, expected }) => {
    const root = d.rootPanel({ id: 'root' })
    const hole: HoleSchema = {
      ...d.hole({ id: 'hole', componentId: 'root-front' }),
      xAnchor: anchor,
      yAnchor: anchor,
      xOffset: 11,
      yOffset: -17,
      ...radii,
    }
    const original = d.assembly({ id: 'sp', root, holes: [hole] })
    const position =
      axis === 'horizontal'
        ? { xAnchor: expected, xOffset: anchor === 'middle' ? -11 : 11 }
        : { yAnchor: expected, yOffset: anchor === 'middle' ? 17 : -17 }
    expect(flip(createBaseOperationParams(original), { model: hole, axis: axis }).assembly.holes[0]).toEqual({
      ...hole,
      ...mirroredRadii[axis],
      ...position,
    })
  })

  it('mirrors hole-targeted stitching without changing the owner or unrelated stitching', () => {
    const root = d.rootPanel({ id: 'root', ...radii })
    const hole: HoleSchema = { ...d.hole({ id: 'hole', componentId: 'root-front' }), ...radii }
    const ownStitch = d.componentBoundsStitchLine({ id: 'own', targetId: 'hole', targetType: 'hole', ...radii })
    const otherStitch = d.componentBoundsStitchLine({
      id: 'other',
      targetId: 'root-front',
      targetType: 'component',
      ...radii,
    })
    const original = d.assembly({ id: 'sp', root, holes: [hole], stitchLines: [ownStitch, otherStitch] })
    const result = flip(createBaseOperationParams(original), { model: hole, axis: axis }).assembly
    expect(result.components.root).toBe(root)
    expect(result.stitchLines[0]).toMatchObject(mirroredRadii[axis])
    expect(result.stitchLines[1]).toBe(otherStitch)
  })

  it('mirrors standard stitch sides, corners, offsets, radii and route direction', () => {
    const root = d.rootPanel({ id: 'root' })
    const stitchLine = d.componentBoundsStitchLine({
      id: 'stitch',
      targetType: 'component',
      targetId: 'root-front',
      startOffset: 1,
      endOffset: 2,
      stitchDirection: 'start-to-end',
      entryComponentId: 'overlay',
      ...radii,
      autoCornerRadius: false,
      stitchMargin: 7,
      top: true,
      right: true,
      bottom: false,
      left: false,
      topLeftCorner: true,
      topRightCorner: false,
      bottomLeftCorner: false,
      bottomRightCorner: true,
    })
    const original = d.assembly({ id: 'sp', root, stitchLines: [stitchLine] })
    const expected =
      axis === 'horizontal'
        ? {
            top: true,
            right: false,
            bottom: false,
            left: true,
            topLeftCorner: false,
            topRightCorner: true,
            bottomLeftCorner: true,
            bottomRightCorner: false,
          }
        : {
            top: false,
            right: true,
            bottom: true,
            left: false,
            topLeftCorner: false,
            topRightCorner: true,
            bottomLeftCorner: true,
            bottomRightCorner: false,
          }
    const result = flip(createBaseOperationParams(original), { model: stitchLine, axis: axis }).assembly
    expect(result.stitchLines[0]).toEqual({
      ...stitchLine,
      ...mirroredRadii[axis],
      ...expected,
      startOffset: 1,
      endOffset: 2,
      stitchDirection: 'end-to-start',
    })
    expect(result.components.root).toBe(root)
  })

  it('includes owned holes and both target types of stitching while leaving outside objects untouched', () => {
    const root = d.rootPanel({ id: 'root' })
    const selected = d.panel({ id: 'selected', children: ['child'] })
    const child = d.panel({ id: 'child', ...radii })
    const outside = d.panel({ id: 'outside', ...radii })
    const ownHole: HoleSchema = { ...d.hole({ id: 'hole', componentId: 'child' }), ...radii }
    const outsideHole: HoleSchema = { ...d.hole({ id: 'outside-hole', componentId: 'outside' }), ...radii }
    const componentStitch = d.componentBoundsStitchLine({
      id: 'component-stitch',
      targetType: 'component',
      targetId: 'child',
      ...radii,
    })
    const holeStitch = d.componentBoundsStitchLine({
      id: 'hole-stitch',
      targetType: 'hole',
      targetId: 'hole',
      ...radii,
    })
    const outsideStitch = d.componentBoundsStitchLine({
      id: 'outside-stitch',
      targetType: 'component',
      targetId: 'outside',
      entryComponentId: 'selected',
      ...radii,
    })
    const outsideHoleStitch = d.componentBoundsStitchLine({
      id: 'outside-hole-stitch',
      targetType: 'hole',
      targetId: 'outside-hole',
      ...radii,
    })
    const original = d.assembly({
      frontFace: d.rootPanelFace({ id: 'root-front', children: ['selected', 'outside'] }),
      id: 'sp',
      root,
      components: [selected, child, outside],
      holes: [ownHole, outsideHole],
      stitchLines: [componentStitch, holeStitch, outsideStitch, outsideHoleStitch],
    })
    const result = flip(createBaseOperationParams(original), { model: selected, axis: axis }).assembly
    expect(result.components.child).toMatchObject(mirroredRadii[axis])
    expect(result.components.outside).toBe(outside)
    expect(result.components.root).toBe(root)
    expect(result.holes[0]).toMatchObject(mirroredRadii[axis])
    expect(result.holes[1]).toBe(outsideHole)
    expect(result.stitchLines[0]).toMatchObject(mirroredRadii[axis])
    expect(result.stitchLines[1]).toMatchObject(mirroredRadii[axis])
    expect(result.stitchLines[2]).toBe(outsideStitch)
    expect(result.stitchLines[3]).toBe(outsideHoleStitch)
  })

  it('distinguishes identical component, hole and stitch-line IDs', () => {
    const root = d.rootPanel({ id: 'root' })
    const component = d.panel({ id: 'shared', ...radii })
    const outside = d.panel({ id: 'outside' })
    const hole: HoleSchema = { ...d.hole({ id: 'shared', componentId: 'outside' }), ...radii }
    const stitchLine = d.componentBoundsStitchLine({
      id: 'shared',
      targetType: 'component',
      targetId: 'outside',
      ...radii,
    })
    const holeStitch = d.componentBoundsStitchLine({
      id: 'hole-stitch',
      targetType: 'hole',
      targetId: 'shared',
      ...radii,
    })
    const original = d.assembly({
      frontFace: d.rootPanelFace({ id: 'root-front', children: ['shared', 'outside'] }),
      id: 'sp',
      root,
      components: [component, outside],
      holes: [hole],
      stitchLines: [stitchLine, holeStitch],
    })

    const componentResult = flip(createBaseOperationParams(original), { model: component, axis: axis }).assembly
    expect(componentResult.components.shared).toMatchObject(mirroredRadii[axis])
    expect(componentResult.holes[0]).toBe(hole)
    expect(componentResult.stitchLines).toEqual(original.stitchLines)

    const holeResult = flip(createBaseOperationParams(original), { model: hole, axis: axis }).assembly
    expect(holeResult.components.shared).toBe(component)
    expect(holeResult.holes[0]).toMatchObject(mirroredRadii[axis])
    expect(holeResult.stitchLines[0]).toBe(stitchLine)
    expect(holeResult.stitchLines[1]).toMatchObject(mirroredRadii[axis])

    const stitchResult = flip(createBaseOperationParams(original), { model: stitchLine, axis: axis }).assembly
    expect(stitchResult.components.shared).toBe(component)
    expect(stitchResult.holes[0]).toBe(hole)
    expect(stitchResult.stitchLines[1]).toBe(holeStitch)
    expect(stitchResult.stitchLines[0]).toMatchObject(mirroredRadii[axis])
  })

  it('uses the current stored model instead of stale values supplied by a caller', () => {
    const original = createClusterAssembly('up')
    const stale = d.rootPanel({ id: 'root', ...radii, topLeftRadius: 99 })
    expect(flip(createBaseOperationParams(original), { model: stale, axis: axis }).assembly).toEqual(
      flip(createBaseOperationParams(original), { model: original.components.root, axis: axis }).assembly,
    )
  })

  it('flips only the selected stitch-line type regardless of source order', () => {
    const source = createClusterAssembly(axis === 'horizontal' ? 'up' : 'left')
    const pocketStitch = accessors.assembly(source).stitchLine.tPocket('t-stitch')
    const boundsStitch = d.componentBoundsStitchLine({
      id: 'bounds-stitch',
      targetType: 'component',
      targetId: 'root-front',
      ...radii,
    })
    const original = { ...source, stitchLines: [boundsStitch, pocketStitch] }
    const pocketResult = flip(createBaseOperationParams(original), { model: pocketStitch, axis: axis }).assembly
    expect(pocketResult.stitchLines[0]).toBe(boundsStitch)
    expect(pocketResult.stitchLines[1]).toEqual({
      ...pocketStitch,
      startOffset: 2,
      endOffset: 7,
      stitchDirection: 'end-to-start',
    })

    const reordered = { ...original, stitchLines: [pocketStitch, boundsStitch] }
    const boundsResult = flip(createBaseOperationParams(reordered), { model: boundsStitch, axis: axis }).assembly
    expect(boundsResult.stitchLines[0]).toBe(pocketStitch)
    expect(boundsResult.stitchLines[1]).toMatchObject({
      type: 'component-bounds-stitch-line',
      id: 'bounds-stitch',
      ...mirroredRadii[axis],
    })
  })
})

describe.each(orientationCases)(
  'flip: $orientation opening, $axis flip',
  ({ orientation, axis, expectedOrientation, swapsEnds }) => {
    it('mirrors the cluster own radii together with its opening direction', () => {
      const fixture = createClusterAssembly(orientation)
      const cluster = {
        ...accessors.assembly(fixture).component.pocketCluster('cluster'),
        ...radii,
      }
      const original = { ...fixture, components: { ...fixture.components, cluster } }
      const before = structuredClone(original)
      const result = flip(createBaseOperationParams(original), { model: cluster, axis: axis }).assembly
      const flippedCluster = accessors.assembly(result).component.pocketCluster(cluster.id)
      expect(flippedCluster).toMatchObject({
        ...mirroredRadii[axis],
        orientation: expectedOrientation,
      })
      expect(flip(createBaseOperationParams(result), { model: flippedCluster, axis: axis }).assembly).toEqual(original)
      expect(original).toEqual(before)
    })

    it('flips cluster stitching once with its owner and keeps it unchanged when only a pocket is flipped', () => {
      const fixture = createClusterAssembly(orientation)
      const shared = {
        ...accessors.assembly(fixture).stitchLine.tPocket('t-stitch'),
        id: 'shared',
        targetId: 'cluster',
      }
      const unrelated = { ...shared, id: 'unrelated', targetId: 'outside' }
      const original = {
        ...fixture,
        pocketOpenings: {
          ...fixture.pocketOpenings,
          't-opening': { id: 't-opening', name: 'T opening', type: 'straight' as const },
          'front-opening': { id: 'front-opening', name: 'Front opening', type: 'straight' as const },
        },
        components: {
          ...fixture.components,
          cluster: {
            ...accessors.assembly(fixture).component.pocketCluster('cluster'),
            children: ['t', 'second', 'front'],
          },
          second: { ...accessors.assembly(fixture).component.tPocket('t'), id: 'second' },
        },
        stitchLines: [...fixture.stitchLines, shared, unrelated],
      }
      const snapshot = structuredClone(original)
      const source = accessors.assembly(original)
      const clusterResult = flip(createBaseOperationParams(original), {
        model: source.component.pocketCluster('cluster'),
        axis: axis,
      }).assembly
      const accessor = accessors.assembly(clusterResult)
      expect(accessor.stitchLine.tPocket('shared')).toMatchObject({
        targetId: 'cluster',
        startOffset: 2,
        endOffset: 7,
        stitchDirection: swapsEnds ? 'end-to-start' : 'start-to-end',
      })
      expect(accessor.stitchLine.tPocket('shared')).toEqual({
        ...accessor.stitchLine.tPocket('t-stitch'),
        id: 'shared',
        targetId: 'cluster',
      })
      expect(accessor.stitchLine.tPocket('unrelated')).toBe(unrelated)
      const pocketResult = accessors.assembly(
        flip(createBaseOperationParams(original), { model: source.component.tPocket('t'), axis: axis }).assembly,
      )
      expect(pocketResult.stitchLine.tPocket('shared')).toBe(shared)
      const beforeGeometry = accessors.computedAssembly(getComputedAssembly(original, defaultStitchingSettings))
      const afterGeometry = accessors.computedAssembly(getComputedAssembly(clusterResult, defaultStitchingSettings))
      const before = beforeGeometry.stitchLine.byId('shared')
      const after = afterGeometry.stitchLine.byId('shared')
      expect(before.routes).toHaveLength(2)
      expect(after.routes).toHaveLength(2)
      const beforeRect = beforeGeometry.component.pocketCluster('cluster').boundingRect
      const afterRect = afterGeometry.component.pocketCluster('cluster').boundingRect
      for (const route of before.routes) {
        const mirrored = after.routes.find(
          (candidate) => candidate.targetType === route.targetType && candidate.targetId === route.targetId,
        )
        expect(mirrored).toBeDefined()
        if (!isDefined(mirrored)) {
          throw new Error('Expected the same pocket route after flipping')
        }
        const vertices = getVertices(mirrored.path)
        for (const [x, y] of getVertices(route.path)) {
          const relativeX = x - beforeRect.x.toNumber()
          const relativeY = y - beforeRect.y.toNumber()
          const expectedX =
            afterRect.x.toNumber() + (axis === 'horizontal' ? beforeRect.width.toNumber() - relativeX : relativeX)
          const expectedY =
            afterRect.y.toNumber() + (axis === 'vertical' ? beforeRect.height.toNumber() - relativeY : relativeY)
          expect(
            vertices.some(
              ([actualX, actualY]) => Math.abs(actualX - expectedX) < 1e-7 && Math.abs(actualY - expectedY) < 1e-7,
            ),
          ).toBe(true)
        }
      }
      expect(
        flip(createBaseOperationParams(clusterResult), {
          model: accessor.component.pocketCluster('cluster'),
          axis: axis,
        }).assembly,
      ).toEqual(original)
      expect(original).toEqual(snapshot)
    })

    it('mirrors cluster layout and contents while preserving opening references and pocket order', () => {
      const original = createClusterAssembly(orientation)
      const source = accessors.assembly(original)
      const result = accessors.assembly(
        flip(createBaseOperationParams(original), { model: source.component.pocketCluster('cluster'), axis: axis })
          .assembly,
      )
      expect(result.component.pocketCluster('cluster')).toMatchObject({
        orientation: expectedOrientation,
        children: ['t', 'front'],
        ...(axis === 'horizontal'
          ? { topStretch: -2, rightStretch: 7, bottomStretch: 5, leftStretch: 3 }
          : { topStretch: 5, rightStretch: 3, bottomStretch: -2, leftStretch: 7 }),
      })
      expect(result.component.tPocket('t')).toEqual({
        ...source.component.tPocket('t'),
        itemCrossAxisOffset: swapsEnds ? -9 : 9,
      })
      expect(result.component.frontPocket('front')).toEqual({
        ...source.component.frontPocket('front'),
        itemCrossAxisOffset: swapsEnds ? 4 : -4,
        ...mirroredRadii[axis],
        mainAxisAnchor: axis === 'horizontal' ? 'end' : 'start',
      })
      expect(result.component.byId('outside')).toBe(original.components.outside)
      expect(result.stitchLine.tPocket('t-stitch')).toMatchObject({
        startOffset: 2,
        endOffset: 7,
        stitchDirection: swapsEnds ? 'end-to-start' : 'start-to-end',
      })
    })

    it.each(['ID-1', 'HUF'] as const)(
      'preserves %s references and explicit dimensions when flipping the cluster',
      (itemId) => {
        const fixture = createClusterAssembly(orientation)
        const source = accessors.assembly(fixture)
        const original: AssemblySchema = {
          ...fixture,
          pocketItems: {
            [itemId]: {
              type: 'pocket-item',
              id: itemId,
              name: itemId,
              width: 70,
              height: 154,
              topLeftRadius: 0,
              topRightRadius: 0,
              bottomLeftRadius: 0,
              bottomRightRadius: 0,
            },
          } satisfies Record<string, PocketItemSchema>,
          components: {
            ...fixture.components,
            t: { ...source.component.tPocket('t'), itemIds: [itemId] },
            front: { ...source.component.frontPocket('front'), itemIds: [itemId] },
          },
        }
        const cluster = accessors.assembly(original).component.pocketCluster('cluster')
        const before = getComputedAssembly(original, defaultStitchingSettings)
        const flipped = flip(createBaseOperationParams(original), { model: cluster, axis: axis }).assembly
        const after = getComputedAssembly(flipped, defaultStitchingSettings)
        const beforeSource = accessors.computedAssembly(before)
        const afterSource = accessors.computedAssembly(after)
        expect(afterSource.component.tPocket('t').items[0]?.item.id).toBe(itemId)
        expect(afterSource.component.frontPocket('front').items[0]?.item.id).toBe(itemId)
        expect(accessors.assembly(flipped).component.tPocket('t')).toMatchObject({
          itemIds: [itemId],
          itemCrossAxisOffset: swapsEnds ? -9 : 9,
          itemOpeningOffset: 13,
        })
        expect(afterSource.component.tPocket('t').items[0]?.boundingRect.width).toEqual(
          beforeSource.component.tPocket('t').items[0]?.boundingRect.width,
        )
        expect(afterSource.component.tPocket('t').items[0]?.boundingRect.height).toEqual(
          beforeSource.component.tPocket('t').items[0]?.boundingRect.height,
        )
        expect(afterSource.component.frontPocket('front').items[0]?.boundingRect.width).toEqual(
          beforeSource.component.frontPocket('front').items[0]?.boundingRect.width,
        )
        expect(afterSource.component.frontPocket('front').items[0]?.boundingRect.height).toEqual(
          beforeSource.component.frontPocket('front').items[0]?.boundingRect.height,
        )
      },
    )

    it('preserves the opening when flipping an independently selected pocket', () => {
      const original = createClusterAssembly(orientation)
      const source = accessors.assembly(original)
      const tResult = accessors.assembly(
        flip(createBaseOperationParams(original), { model: source.component.tPocket('t'), axis: axis }).assembly,
      )
      expect(tResult.component.tPocket('t').openingId).toBe(source.component.tPocket('t').openingId)
      expect(tResult.pocketOpening.byId('t-opening')).toBe(source.pocketOpening.byId('t-opening'))
      expect(tResult.component.tPocket('t').itemCrossAxisOffset).toBe(swapsEnds ? -9 : 9)
      expect(tResult.component.pocketCluster('cluster')).toBe(source.component.pocketCluster('cluster'))
      expect(tResult.component.frontPocket('front')).toBe(source.component.frontPocket('front'))
      const frontResult = accessors.assembly(
        flip(createBaseOperationParams(original), { model: source.component.frontPocket('front'), axis: axis })
          .assembly,
      )
      expect(frontResult.component.frontPocket('front')).toEqual({
        ...source.component.frontPocket('front'),
        itemCrossAxisOffset: swapsEnds ? 4 : -4,
        ...mirroredRadii[axis],
        mainAxisAnchor: axis === 'horizontal' ? 'end' : 'start',
      })
      expect(frontResult.component.tPocket('t')).toBe(source.component.tPocket('t'))
    })

    it.each(['start-to-end', 'end-to-start'] as const)(
      'mirrors a %s T-pocket stitch without changing its pocket or cluster',
      (stitchDirection) => {
        const fixture = createClusterAssembly(orientation)
        const source = accessors.assembly(fixture)
        const stitchLine = { ...source.stitchLine.tPocket('t-stitch'), stitchDirection }
        const original = { ...fixture, stitchLines: [stitchLine] }
        const result = flip(createBaseOperationParams(original), { model: stitchLine, axis: axis }).assembly
        expect(result.components).toBe(original.components)
        expect(result.stitchLines[0]).toEqual(
          swapsEnds
            ? {
                ...stitchLine,
                startOffset: 2,
                endOffset: 7,
                stitchDirection: stitchDirection === 'start-to-end' ? 'end-to-start' : 'start-to-end',
              }
            : stitchLine,
        )
        if (!swapsEnds) {
          expect(result).toBe(original)
        }
      },
    )

    it('produces mirrored contour vertices for symmetric openings', () => {
      const fixture = createClusterAssembly(orientation)
      const original: AssemblySchema = {
        ...fixture,
        pocketOpenings: {
          ...fixture.pocketOpenings,
          't-opening': { id: 't-opening', name: 'T opening', type: 'straight' },
          'front-opening': { id: 'front-opening', name: 'Front opening', type: 'straight' },
        },
      }
      const source = accessors.assembly(original)
      const result = accessors.assembly(
        flip(createBaseOperationParams(original), { model: source.component.pocketCluster('cluster'), axis: axis })
          .assembly,
      )
      const rect: RectSchema = {
        x: new BigNumber(11),
        y: new BigNumber(17),
        width: new BigNumber(100),
        height: new BigNumber(120),
      }
      for (const [index, pocketId] of ['t', 'front'].entries()) {
        const pocket = source.component.pocket(pocketId)
        const flippedPocket = result.component.pocket(pocketId)
        const cluster = source.component.pocketCluster('cluster')
        const flippedCluster = result.component.pocketCluster('cluster')
        const calculator = createPocketCalculator(
          pocket,
          cluster,
          source.pocketOpening.byId(pocket.openingId),
          calculatePocketBoundingBox(cluster, rect, index),
          ZERO_CORNER_RADIUS,
        )
        const flippedCalculator = createPocketCalculator(
          flippedPocket,
          flippedCluster,
          result.pocketOpening.byId(flippedPocket.openingId),
          calculatePocketBoundingBox(flippedCluster, rect, index),
          ZERO_CORNER_RADIUS,
        )
        const before = narrowers.is.tPocket(pocket) ? calculator.getTPocketPath() : calculator.getFrontPocketPath()
        const after = narrowers.is.tPocket(pocket)
          ? flippedCalculator.getTPocketPath()
          : flippedCalculator.getFrontPocketPath()
        const mirroredVertices = getVertices(before).map(([x, y]) =>
          axis === 'horizontal' ? [122 - x, y] : [x, 154 - y],
        )
        const actualVertices = getVertices(after)
        expect(actualVertices).toHaveLength(mirroredVertices.length)
        for (const [x, y] of mirroredVertices) {
          expect(
            actualVertices.some(([actualX, actualY]) => Math.abs(actualX - x) < 1e-8 && Math.abs(actualY - y) < 1e-8),
          ).toBe(true)
        }
      }
    })

    it('preserves straight and recessed settings', () => {
      const original = createClusterAssembly(orientation)
      const source = accessors.assembly(original)
      const openings: PocketOpeningSchema[] = [
        { id: 'opening', name: 'Opening', type: 'straight' },
        {
          id: 'opening',
          name: 'Opening',
          type: 'recessed',
          recessOuterInset: 15,
          recessInnerOffset: 8,
          recessDepth: 10,
          recessInnerRadius: 5,
          recessOuterRadius: 3,
        },
      ]
      for (const opening of openings) {
        const current: AssemblySchema = {
          ...original,
          pocketOpenings: { ...original.pocketOpenings, [opening.id]: opening },
          components: {
            ...original.components,
            t: { ...source.component.tPocket('t'), openingId: opening.id },
            front: { ...source.component.frontPocket('front'), openingId: opening.id },
          },
        }
        const result = accessors.assembly(
          flip(createBaseOperationParams(current), { model: source.component.pocketCluster('cluster'), axis: axis })
            .assembly,
        )
        expect(result.pocketOpening.byId(result.component.tPocket('t').openingId)).toBe(opening)
        expect(result.pocketOpening.byId(result.component.frontPocket('front').openingId)).toBe(opening)
      }
    })

    it('preserves the input and restores every selectable model after two flips', () => {
      const original = createClusterAssembly(orientation)
      original.holes.push({ ...d.hole({ id: 'hole', componentId: 'front' }), xAnchor: 'middle', xOffset: 11, ...radii })
      original.stitchLines.push(
        d.componentBoundsStitchLine({ id: 'bounds', targetType: 'hole', targetId: 'hole', ...radii }),
      )
      const snapshot = structuredClone(original)
      const models = [...Object.values(original.components), ...original.holes, ...original.stitchLines]
      for (const model of models) {
        const flipped = flip(createBaseOperationParams(original), { model: model, axis: axis }).assembly
        expect(flip(createBaseOperationParams(flipped), { model: model, axis: axis }).assembly).toEqual(snapshot)
        expect(original).toEqual(snapshot)
      }
    })
  },
)

const getVertices = (path: PathSchema): number[][] => {
  return path.commands.flatMap((command) =>
    narrowers.path.is.close(command) ? [] : [[command.point.x.toNumber(), command.point.y.toNumber()]],
  )
}

describe.each<PocketOrientationSchema>(['up', 'right', 'down', 'left'])('optical illusion flip: %s', (orientation) => {
  describe.each<PocketOpeningSideSchema>(['start', 'end'])('direction: %s', (direction) => {
    it.each(axes)('preserves shared opening direction and parameters along %s', (axis) => {
      const opening: OpticalIllusionPocketOpeningSchema = {
        id: 'opening',
        name: 'Opening',
        type: 'optical-illusion',
        illusionSide: direction,
        illusionStartInset: 12,
        illusionEndInset: 25,
        illusionLeadingRadius: 3,
        illusionTrailingRadius: 7,
      }
      const root = d.rootPanel({ id: 'root' })
      const cluster = d.pocketCluster({ id: 'cluster', children: ['t', 'front'], orientation })
      const t = d.tPocket({ id: 't', openingId: opening.id })
      const front = d.frontPocket({ id: 'front', openingId: opening.id })
      const source = d.assembly({
        frontFace: d.rootPanelFace({ id: 'root-front', children: ['cluster'] }),
        id: 'sub',
        root,
        components: [cluster, t, front],
        pocketOpenings: [opening],
      })
      const pocketFlip = flip(createBaseOperationParams(source), { model: t, axis: axis }).assembly
      expect(pocketFlip.pocketOpenings).toBe(source.pocketOpenings)
      expect(accessors.assembly(pocketFlip).component.tPocket('t').openingId).toBe(opening.id)
      const clusterFlip = flip(createBaseOperationParams(source), { model: cluster, axis: axis }).assembly
      expect(clusterFlip.pocketOpenings).toBe(source.pocketOpenings)
      expect(accessors.assembly(clusterFlip).component.tPocket('t').openingId).toBe(opening.id)
      expect(
        flip(createBaseOperationParams(clusterFlip), {
          model: accessors.assembly(clusterFlip).component.pocketCluster('cluster'),
          axis: axis,
        }).assembly,
      ).toEqual(source)
    })
  })
})

it.each(axes)('mirrors asymmetric hole stretch along %s and restores it with a second flip', (axis) => {
  const hole = d.hole({
    id: 'hole',
    componentId: 'root-front',
    autoWidth: true,
    topStretch: 2,
    rightStretch: -3,
    bottomStretch: 5,
    leftStretch: -7,
  })
  const source = d.assembly({ id: 'sub', root: d.rootPanel({ id: 'root' }), holes: [hole] })
  const result = flip(createBaseOperationParams(source), { model: hole, axis }).assembly
  expect(result.holes[0]).toMatchObject(
    axis === 'horizontal'
      ? { topStretch: 2, rightStretch: -7, bottomStretch: 5, leftStretch: -3, autoWidth: true }
      : { topStretch: 5, rightStretch: -3, bottomStretch: 2, leftStretch: -7, autoWidth: true },
  )
  expect(flip(createBaseOperationParams(result), { model: result.holes[0], axis }).assembly).toEqual(source)
})
