import { describe, expect, it } from 'vitest'
import { d } from '../../testData'
import { OptionalComponentAccessor } from './OptionalComponentAccessor'
import { OptionalHoleAccessor } from './OptionalHoleAccessor'
import { OptionalStitchLineAccessor } from './OptionalStitchLineAccessor'

const createAccessor = (assembly: ReturnType<typeof d.assembly>): OptionalStitchLineAccessor => {
  const component = new OptionalComponentAccessor(assembly)
  const holes = new OptionalHoleAccessor(assembly)
  return new OptionalStitchLineAccessor(assembly, holes, component)
}

describe('OptionalStitchLineAccessor', () => {
  describe('byId', () => {
    const stitchLine = d.componentBoundsStitchLine({
      id: 'line',
      target: { type: 'component', id: 'component' },
    })
    const accessor = createAccessor(d.assembly({ id: 'assembly', stitchLines: [stitchLine] }))

    it('returns the matching stitch line', () => {
      expect(accessor.byId('line')).toBe(stitchLine)
    })

    it('returns undefined for a missing stitch line', () => {
      expect(accessor.byId('missing')).toBeUndefined()
    })

    it('returns undefined for an inherited record key', () => {
      expect(accessor.byId('toString')).toBeUndefined()
    })
  })

  describe('stitchLines', () => {
    const first = d.componentBoundsStitchLine({
      id: 'first',
      target: { type: 'component', id: 'component' },
    })
    const second = d.tPocketStitchLine({
      id: 'second',
      target: { type: 'component', id: 'component' },
    })
    const accessor = createAccessor(d.assembly({ id: 'assembly', stitchLines: [second, first] }))

    it('returns all stitch lines in record order', () => {
      expect(accessor.stitchLines()).toEqual([second, first])
    })
  })

  describe('bounds', () => {
    const bounds = d.componentBoundsStitchLine({
      id: 'bounds',
      target: { type: 'component', id: 'component' },
    })
    const tPocket = d.tPocketStitchLine({
      id: 't-pocket',
      target: { type: 'component', id: 'component' },
    })
    const accessor = createAccessor(d.assembly({ id: 'assembly', stitchLines: [bounds, tPocket] }))

    it('returns a component-bounds stitch line', () => {
      expect(accessor.bounds('bounds')).toBe(bounds)
    })

    it('returns undefined for another stitch-line type', () => {
      expect(accessor.bounds('t-pocket')).toBeUndefined()
    })

    it('returns undefined for a missing stitch line', () => {
      expect(accessor.bounds('missing')).toBeUndefined()
    })
  })

  describe('tPocket', () => {
    const bounds = d.componentBoundsStitchLine({
      id: 'bounds',
      target: { type: 'component', id: 'component' },
    })
    const tPocket = d.tPocketStitchLine({
      id: 't-pocket',
      target: { type: 'component', id: 'component' },
    })
    const accessor = createAccessor(d.assembly({ id: 'assembly', stitchLines: [bounds, tPocket] }))

    it('returns a T-pocket stitch line', () => {
      expect(accessor.tPocket('t-pocket')).toBe(tPocket)
    })

    it('returns undefined for another stitch-line type', () => {
      expect(accessor.tPocket('bounds')).toBeUndefined()
    })

    it('returns undefined for a missing stitch line', () => {
      expect(accessor.tPocket('missing')).toBeUndefined()
    })
  })

  describe('pocketCluster', () => {
    const bounds = d.componentBoundsStitchLine({
      id: 'bounds',
      target: { type: 'component', id: 'component' },
    })
    const cluster = d.pocketClusterStitchLine({
      id: 'cluster',
      target: { type: 'component-face', id: 'component', face: 'front' },
    })
    const accessor = createAccessor(d.assembly({ id: 'assembly', stitchLines: [bounds, cluster] }))

    it('returns a pocket-cluster stitch line', () => {
      expect(accessor.pocketCluster('cluster')).toBe(cluster)
    })

    it('returns undefined for another stitch-line type', () => {
      expect(accessor.pocketCluster('bounds')).toBeUndefined()
    })

    it('returns undefined for a missing stitch line', () => {
      expect(accessor.pocketCluster('missing')).toBeUndefined()
    })
  })

  describe('byOwner', () => {
    const root = d.panel({ id: 'root' })
    const target = d.panel({ id: 'target' })
    const tPocket = d.tPocket({ id: 't-pocket' })
    const hole = d.hole({
      id: 'hole',
      target: { type: 'component-face', id: 'target', face: 'front' },
    })
    const boundsComponent = d.componentBoundsStitchLine({
      id: 'bounds-component',
      target: { type: 'component', id: 'target' },
    })
    const boundsHole = d.componentBoundsStitchLine({
      id: 'bounds-hole',
      target: { type: 'hole', id: 'hole' },
    })
    const singlePocket = d.tPocketStitchLine({
      id: 'single-pocket',
      target: { type: 'component', id: 't-pocket' },
    })
    const cluster = d.pocketClusterStitchLine({
      id: 'cluster',
      target: { type: 'component-face', id: 'root', face: 'front' },
    })
    const assembly = d.assembly({
      id: 'assembly',
      components: [root, target, tPocket],
      holes: [hole],
      stitchLines: [boundsComponent, boundsHole, singlePocket, cluster],
    })
    const accessor = createAccessor(assembly)

    it('indexes a component target by its component', () => {
      expect(accessor.byOwner('target')).toEqual([boundsComponent, boundsHole])
    })

    it('indexes a T-pocket target by its T-pocket', () => {
      expect(accessor.byOwner('t-pocket')).toEqual([singlePocket])
    })

    it('indexes a component-face target by its component', () => {
      expect(accessor.byOwner('root')).toEqual([cluster])
    })

    it('returns an empty list for an owner without lines', () => {
      expect(accessor.byOwner('missing')).toEqual([])
    })

    it('does not mutate the assembly', () => {
      const before = structuredClone(assembly)
      accessor.byOwner('target')
      expect(assembly).toEqual(before)
    })
  })

  describe('defaultEntry', () => {
    const root = d.panel({ id: 'root' })
    const target = d.panel({ id: 'target' })
    const tPocket = d.tPocket({ id: 't-pocket' })
    const pocket = d.tPocket({ id: 'route-pocket' })
    const hole = d.hole({
      id: 'hole',
      target: { type: 'component-face', id: 'target', face: 'front' },
    })
    const boundsComponent = d.componentBoundsStitchLine({
      id: 'bounds-component',
      target: { type: 'component', id: 'target' },
      entry: { type: 'component', face: 'back' },
    })
    const boundsHole = d.componentBoundsStitchLine({
      id: 'bounds-hole',
      target: { type: 'hole', id: 'hole' },
      entry: { type: 'component', face: 'back' },
    })
    const singlePocket = d.tPocketStitchLine({
      id: 'single-pocket',
      target: { type: 'component', id: 't-pocket' },
      entry: { type: 'component', face: 'back' },
    })
    const cluster = d.pocketClusterStitchLine({
      id: 'cluster',
      target: { type: 'component-face', id: 'root', face: 'front' },
      entry: { type: 'component', face: 'back' },
    })
    const explicit = d.componentBoundsStitchLine({
      id: 'explicit',
      target: { type: 'component', id: 'target' },
      entry: { type: 'component', id: 'root', face: 'back' },
    })
    const missingTarget = d.componentBoundsStitchLine({
      id: 'missing-target',
      target: { type: 'component', id: 'missing' },
    })
    const accessor = createAccessor(
      d.assembly({
        id: 'assembly',
        components: [root, target, tPocket, pocket],
        holes: [hole],
        stitchLines: [boundsComponent, boundsHole, singlePocket, cluster, explicit, missingTarget],
      }),
    )

    it('uses the target component for a component target', () => {
      expect(accessor.defaultEntry('bounds-component')).toEqual({
        type: 'component',
        id: 'target',
        face: 'back',
      })
    })

    it('uses the owning component for a hole target', () => {
      expect(accessor.defaultEntry('bounds-hole')).toEqual({
        type: 'component',
        id: 'target',
        face: 'back',
      })
    })

    it('uses the target T-pocket for a T-pocket line', () => {
      expect(accessor.defaultEntry('single-pocket')).toEqual({
        type: 'component',
        id: 't-pocket',
        face: 'back',
      })
    })

    it('uses the route T-pocket for a pocket-cluster line', () => {
      expect(accessor.defaultEntry('cluster', 'route-pocket')).toEqual({
        type: 'component',
        id: 'route-pocket',
        face: 'back',
      })
    })

    it('returns undefined for a pocket-cluster line without a route T-pocket', () => {
      expect(accessor.defaultEntry('cluster')).toBeUndefined()
    })

    it('ignores a stored explicit entry ID', () => {
      expect(accessor.defaultEntry('explicit')).toEqual({
        type: 'component',
        id: 'target',
        face: 'back',
      })
    })

    it('returns undefined for a missing target component', () => {
      expect(accessor.defaultEntry('missing-target')).toBeUndefined()
    })
  })

  describe('entry', () => {
    const root = d.panel({ id: 'root' })
    const target = d.panel({ id: 'target' })
    const tPocket = d.tPocket({ id: 't-pocket' })
    const bounds = d.componentBoundsStitchLine({
      id: 'bounds',
      target: { type: 'component', id: 'target' },
      entry: { type: 'component', id: 'root', face: 'back' },
    })
    const singlePocket = d.tPocketStitchLine({
      id: 'single-pocket',
      target: { type: 'component', id: 't-pocket' },
      entry: { type: 'component', id: 'root', face: 'back' },
    })
    const cluster = d.pocketClusterStitchLine({
      id: 'cluster',
      target: { type: 'component-face', id: 'root', face: 'front' },
      entry: { type: 'component', id: 'root', face: 'back' },
    })
    const implicit = d.componentBoundsStitchLine({
      id: 'implicit',
      target: { type: 'component', id: 'target' },
    })
    const unresolved = d.componentBoundsStitchLine({
      id: 'unresolved',
      target: { type: 'component', id: 'target' },
      entry: { type: 'component', id: 'missing', face: 'back' },
    })
    const accessor = createAccessor(
      d.assembly({
        id: 'assembly',
        components: [root, target, tPocket],
        stitchLines: [bounds, singlePocket, cluster, implicit, unresolved],
      }),
    )

    it('uses the stored entry override for a component-bounds line', () => {
      expect(accessor.entry('bounds')).toEqual({
        type: 'component',
        id: 'root',
        face: 'back',
      })
    })

    it('uses the stored entry override for a T-pocket line', () => {
      expect(accessor.entry('single-pocket')).toEqual({
        type: 'component',
        id: 'root',
        face: 'back',
      })
    })

    it('uses the stored entry override for a pocket-cluster line', () => {
      expect(accessor.entry('cluster')).toEqual({
        type: 'component',
        id: 'root',
        face: 'back',
      })
    })

    it('falls back to the implicit entry', () => {
      expect(accessor.entry('implicit')).toEqual({
        type: 'component',
        id: 'target',
        face: 'front',
      })
    })

    it('returns undefined when the stored entry component does not resolve', () => {
      expect(accessor.entry('unresolved')).toBeUndefined()
    })

    it('returns undefined for a missing stitch line', () => {
      expect(accessor.entry('missing')).toBeUndefined()
    })
  })

  describe('defaultExit', () => {
    describe('component targets', () => {
      const root = d.panel({
        id: 'root',
        front: d.face({ children: ['target'] }),
        back: d.face({ children: ['back-target'] }),
      })
      const target = d.panel({ id: 'target' })
      const backTarget = d.panel({ id: 'back-target' })
      const hole = d.hole({
        id: 'hole',
        target: { type: 'component-face', id: 'target', face: 'front' },
      })
      const ownSide = d.componentBoundsStitchLine({
        id: 'own-side',
        target: { type: 'component', id: 'target' },
      })
      const oppositeSide = d.componentBoundsStitchLine({
        id: 'opposite-side',
        target: { type: 'component', id: 'target' },
        entry: { type: 'component', face: 'back' },
      })
      const explicitOpposite = d.componentBoundsStitchLine({
        id: 'explicit-opposite',
        target: { type: 'component', id: 'target' },
        entry: { type: 'component', id: 'root', face: 'back' },
      })
      const backOwnSide = d.componentBoundsStitchLine({
        id: 'back-own-side',
        target: { type: 'component', id: 'back-target' },
      })
      const backOppositeSide = d.componentBoundsStitchLine({
        id: 'back-opposite-side',
        target: { type: 'component', id: 'back-target' },
        entry: { type: 'component', face: 'back' },
      })
      const holeOwnSide = d.componentBoundsStitchLine({
        id: 'hole-own-side',
        target: { type: 'hole', id: 'hole' },
      })
      const holeOppositeSide = d.componentBoundsStitchLine({
        id: 'hole-opposite-side',
        target: { type: 'hole', id: 'hole' },
        entry: { type: 'component', face: 'back' },
      })
      const accessor = createAccessor(
        d.assembly({
          id: 'assembly',
          root: 'root',
          components: [root, target, backTarget],
          holes: [hole],
          stitchLines: [
            ownSide,
            oppositeSide,
            explicitOpposite,
            backOwnSide,
            backOppositeSide,
            holeOwnSide,
            holeOppositeSide,
          ],
        }),
      )

      it('uses the topmost material component when entering on the target side', () => {
        expect(accessor.defaultExit('own-side')).toEqual({ type: 'component', id: 'root' })
      })

      it('uses the target when entering from the opposite side', () => {
        expect(accessor.defaultExit('opposite-side')).toEqual({
          type: 'component',
          id: 'target',
        })
      })

      it('uses the target when an explicit entry is on the opposite side', () => {
        expect(accessor.defaultExit('explicit-opposite')).toEqual({
          type: 'component',
          id: 'target',
        })
      })

      it('uses the topmost material component for a target on a back face', () => {
        expect(accessor.defaultExit('back-own-side')).toEqual({
          type: 'component',
          id: 'root',
        })
      })

      it('uses the target for a back-facing target entered from the opposite side', () => {
        expect(accessor.defaultExit('back-opposite-side')).toEqual({
          type: 'component',
          id: 'back-target',
        })
      })

      it('uses the owning component for a hole target on its own side', () => {
        expect(accessor.defaultExit('hole-own-side')).toEqual({
          type: 'component',
          id: 'root',
        })
      })

      it('uses the hole owner when a hole target is entered from the opposite side', () => {
        expect(accessor.defaultExit('hole-opposite-side')).toEqual({
          type: 'component',
          id: 'target',
        })
      })
    })

    describe('pocket targets', () => {
      const root = d.panel({
        id: 'root',
        front: d.face({ children: ['layout', 't-pocket', 'route-pocket'] }),
      })
      const layout = d.panel({
        id: 'layout',
        material: false,
        front: d.face({ children: ['hosted-t-pocket'] }),
      })
      const tPocket = d.tPocket({ id: 't-pocket' })
      const hostedTPocket = d.tPocket({ id: 'hosted-t-pocket' })
      const routePocket = d.tPocket({ id: 'route-pocket' })
      const singleOwnSide = d.tPocketStitchLine({
        id: 'single-own-side',
        target: { type: 'component', id: 't-pocket' },
      })
      const singleOppositeSide = d.tPocketStitchLine({
        id: 'single-opposite-side',
        target: { type: 'component', id: 't-pocket' },
        entry: { type: 'component', face: 'back' },
      })
      const hostedOwnSide = d.tPocketStitchLine({
        id: 'hosted-own-side',
        target: { type: 'component', id: 'hosted-t-pocket' },
      })
      const clusterOwnSide = d.pocketClusterStitchLine({
        id: 'cluster-own-side',
        target: { type: 'component-face', id: 'root', face: 'front' },
      })
      const clusterOppositeSide = d.pocketClusterStitchLine({
        id: 'cluster-opposite-side',
        target: { type: 'component-face', id: 'root', face: 'front' },
        entry: { type: 'component', face: 'back' },
      })
      const accessor = createAccessor(
        d.assembly({
          id: 'assembly',
          root: 'root',
          components: [root, layout, tPocket, hostedTPocket, routePocket],
          stitchLines: [singleOwnSide, singleOppositeSide, hostedOwnSide, clusterOwnSide, clusterOppositeSide],
        }),
      )

      it('uses the host material for a T-pocket entered from its own side', () => {
        expect(accessor.defaultExit('single-own-side')).toEqual({
          type: 'component',
          id: 'root',
        })
      })

      it('uses the T-pocket when entered from the opposite side', () => {
        expect(accessor.defaultExit('single-opposite-side')).toEqual({
          type: 'component',
          id: 't-pocket',
        })
      })

      it('skips material-less panels when finding the host material', () => {
        expect(accessor.defaultExit('hosted-own-side')).toEqual({
          type: 'component',
          id: 'root',
        })
      })

      it('uses the host material for a pocket-cluster route on its own side', () => {
        expect(accessor.defaultExit('cluster-own-side', 'route-pocket')).toEqual({
          type: 'component',
          id: 'root',
        })
      })

      it('uses the route T-pocket when entered from the opposite side', () => {
        expect(accessor.defaultExit('cluster-opposite-side', 'route-pocket')).toEqual({
          type: 'component',
          id: 'route-pocket',
        })
      })

      it('returns undefined for a pocket-cluster route without a pocket ID', () => {
        expect(accessor.defaultExit('cluster-own-side')).toBeUndefined()
      })
    })

    describe('missing data', () => {
      const target = d.panel({ id: 'target' })
      const line = d.componentBoundsStitchLine({
        id: 'line',
        target: { type: 'component', id: 'target' },
      })
      const missingTarget = d.componentBoundsStitchLine({
        id: 'missing-target',
        target: { type: 'component', id: 'missing' },
      })
      const missingEntry = d.componentBoundsStitchLine({
        id: 'missing-entry',
        target: { type: 'component', id: 'target' },
        entry: { type: 'component', id: 'missing', face: 'front' },
      })
      const withoutRoot = createAccessor(
        d.assembly({
          id: 'assembly',
          components: [target],
          stitchLines: [line, missingTarget, missingEntry],
        }),
      )

      it('returns undefined when the root is missing', () => {
        expect(withoutRoot.defaultExit('line')).toBeUndefined()
      })

      it('returns undefined when the target component is missing', () => {
        expect(withoutRoot.defaultExit('missing-target')).toBeUndefined()
      })

      it('returns undefined when the entry component is missing', () => {
        expect(withoutRoot.defaultExit('missing-entry')).toBeUndefined()
      })

      it('returns undefined for a missing stitch line', () => {
        expect(withoutRoot.defaultExit('missing')).toBeUndefined()
      })
    })
  })

  describe('exit', () => {
    const root = d.panel({
      id: 'root',
      front: d.face({ children: ['target', 'other'] }),
    })
    const target = d.panel({ id: 'target' })
    const other = d.panel({ id: 'other' })
    const defaultLine = d.componentBoundsStitchLine({
      id: 'default',
      target: { type: 'component', id: 'target' },
    })
    const explicit = d.componentBoundsStitchLine({
      id: 'explicit',
      target: { type: 'component', id: 'target' },
      exit: { type: 'component', id: 'other' },
    })
    const unresolved = d.componentBoundsStitchLine({
      id: 'unresolved',
      target: { type: 'component', id: 'target' },
      exit: { type: 'component', id: 'missing' },
    })
    const accessor = createAccessor(
      d.assembly({
        id: 'assembly',
        root: 'root',
        components: [root, target, other],
        stitchLines: [defaultLine, explicit, unresolved],
      }),
    )

    it('returns the stored exit override', () => {
      expect(accessor.exit('explicit')).toEqual({ type: 'component', id: 'other' })
    })

    it('falls back to the default exit', () => {
      expect(accessor.exit('default')).toEqual({ type: 'component', id: 'root' })
    })

    it('returns undefined when the stored exit component does not resolve', () => {
      expect(accessor.exit('unresolved')).toBeUndefined()
    })

    it('returns undefined for a missing stitch line', () => {
      expect(accessor.exit('missing')).toBeUndefined()
    })
  })

  describe('names', () => {
    const first = d.componentBoundsStitchLine({
      id: 'first',
      name: 'Shared',
      target: { type: 'component', id: 'component' },
    })
    const second = d.tPocketStitchLine({
      id: 'second',
      name: 'Shared',
      target: { type: 'component', id: 'component' },
    })
    const accessor = createAccessor(d.assembly({ id: 'assembly', stitchLines: [first, second] }))

    it('returns unique stitch-line names', () => {
      expect(accessor.names()).toEqual(new Set(['Shared']))
    })

    it('returns a new set that cannot change later results', () => {
      const names = accessor.names()
      names.clear()
      names.add('Temporary')
      expect(accessor.names()).toEqual(new Set(['Shared']))
    })

    it('returns no names for an empty assembly', () => {
      const empty = createAccessor(d.assembly({ id: 'assembly' }))
      expect(empty.names()).toEqual(new Set())
    })
  })

  it('resolves stitch lines regardless of record order', () => {
    const bounds = d.componentBoundsStitchLine({
      id: 'bounds',
      target: { type: 'component', id: 'component' },
    })
    const tPocket = d.tPocketStitchLine({
      id: 't-pocket',
      target: { type: 'component', id: 'component' },
    })
    const cluster = d.pocketClusterStitchLine({
      id: 'cluster',
      target: { type: 'component-face', id: 'component', face: 'front' },
    })
    const accessor = createAccessor(d.assembly({ id: 'assembly', stitchLines: [cluster, tPocket, bounds] }))
    expect(accessor.byId('bounds')).toBe(bounds)
    expect(accessor.bounds('bounds')).toBe(bounds)
    expect(accessor.tPocket('t-pocket')).toBe(tPocket)
    expect(accessor.pocketCluster('cluster')).toBe(cluster)
  })

  it('works with all public methods detached', () => {
    const root = d.panel({ id: 'root', front: d.face({ children: ['target', 't-pocket'] }) })
    const target = d.panel({ id: 'target' })
    const tPocket = d.tPocket({ id: 't-pocket' })
    const bounds = d.componentBoundsStitchLine({
      id: 'bounds',
      target: { type: 'component', id: 'target' },
    })
    const singlePocket = d.tPocketStitchLine({
      id: 'single-pocket',
      target: { type: 'component', id: 't-pocket' },
    })
    const cluster = d.pocketClusterStitchLine({
      id: 'cluster',
      target: { type: 'component-face', id: 'root', face: 'front' },
    })
    const assembly = d.assembly({
      id: 'assembly',
      root: 'root',
      components: [root, target, tPocket],
      stitchLines: [bounds, singlePocket, cluster],
    })
    const accessor = createAccessor(assembly)
    const {
      byId,
      stitchLines,
      bounds: getBounds,
      tPocket: getTPocket,
      pocketCluster,
      byOwner,
      defaultEntry,
      entry,
      defaultExit,
      exit,
      names,
    } = accessor
    expect(() => {
      byId('bounds')
      stitchLines()
      getBounds('bounds')
      getTPocket('single-pocket')
      pocketCluster('cluster')
      byOwner('target')
      defaultEntry('bounds')
      entry('bounds')
      defaultExit('bounds')
      exit('bounds')
      names()
    }).not.toThrow()
  })

  it('does not mutate the assembly across public lookups and endpoint resolution', () => {
    const root = d.panel({ id: 'root', front: d.face({ children: ['target', 't-pocket'] }) })
    const target = d.panel({ id: 'target' })
    const tPocket = d.tPocket({ id: 't-pocket' })
    const line = d.componentBoundsStitchLine({
      id: 'line',
      target: { type: 'component', id: 'target' },
    })
    const singlePocket = d.tPocketStitchLine({
      id: 'single-pocket',
      target: { type: 'component', id: 't-pocket' },
    })
    const assembly = d.assembly({
      id: 'assembly',
      root: 'root',
      components: [root, target, tPocket],
      stitchLines: [line, singlePocket],
    })
    const before = structuredClone(assembly)
    const reader = createAccessor(assembly)
    reader.byId('line')
    reader.stitchLines()
    reader.bounds('line')
    reader.tPocket('single-pocket')
    reader.pocketCluster('line')
    reader.byOwner('target')
    reader.defaultEntry('line')
    reader.entry('line')
    reader.defaultExit('line')
    reader.exit('line')
    reader.names()
    expect(assembly).toEqual(before)
  })
})
