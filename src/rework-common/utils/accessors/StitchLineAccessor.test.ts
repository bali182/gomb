import { describe, expect, it } from 'vitest'
import { d } from '../../testData'
import { OptionalComponentAccessor } from './OptionalComponentAccessor'
import { OptionalHoleAccessor } from './OptionalHoleAccessor'
import { OptionalStitchLineAccessor } from './OptionalStitchLineAccessor'
import { StitchLineAccessor } from './StitchLineAccessor'

const owner = { type: 'assembly', id: 'assembly' }

describe('StitchLineAccessor', () => {
  const root = d.panel({
    id: 'root',
    front: d.face({ children: ['target', 't-pocket'] }),
  })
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
  const missingTarget = d.componentBoundsStitchLine({
    id: 'missing-target',
    target: { type: 'component', id: 'missing' },
  })
  const unresolvedExit = d.componentBoundsStitchLine({
    id: 'unresolved-exit',
    target: { type: 'component', id: 'target' },
    exit: { type: 'component', id: 'missing' },
  })
  const assembly = d.assembly({
    id: 'assembly',
    root: 'root',
    components: [root, target, tPocket],
    stitchLines: [bounds, singlePocket, cluster, missingTarget, unresolvedExit],
  })
  const optional = new OptionalStitchLineAccessor(
    assembly,
    new OptionalHoleAccessor(assembly),
    new OptionalComponentAccessor(assembly),
  )
  const accessor = new StitchLineAccessor(optional, owner)

  describe('byId', () => {
    it('returns the matching stitch line', () => {
      expect(accessor.byId('bounds')).toBe(bounds)
    })

    it('throws for a missing stitch line', () => {
      expect(() => accessor.byId('missing')).toThrow()
    })
  })

  it('resolves stitch lines regardless of record order', () => {
    const bounds = d.componentBoundsStitchLine({
      id: 'bounds',
      target: { type: 'component', id: 'root' },
    })
    const tPocketLine = d.tPocketStitchLine({
      id: 't-pocket',
      target: { type: 'component', id: 't-pocket' },
    })
    const cluster = d.pocketClusterStitchLine({
      id: 'cluster',
      target: { type: 'component-face', id: 'root', face: 'front' },
    })
    const reverseAssembly = d.assembly({
      id: 'assembly',
      root: 'root',
      components: [root, tPocket],
      stitchLines: [cluster, tPocketLine, bounds],
    })
    const reverseAccessor = new StitchLineAccessor(
      new OptionalStitchLineAccessor(
        reverseAssembly,
        new OptionalHoleAccessor(reverseAssembly),
        new OptionalComponentAccessor(reverseAssembly),
      ),
      owner,
    )
    expect(reverseAccessor.byId('bounds')).toBe(bounds)
    expect(reverseAccessor.bounds('bounds')).toBe(bounds)
    expect(reverseAccessor.tPocket('t-pocket')).toBe(tPocketLine)
    expect(reverseAccessor.pocketCluster('cluster')).toBe(cluster)
  })

  describe('stitchLines', () => {
    it('returns all stitch lines in record order', () => {
      expect(accessor.stitchLines()).toEqual([bounds, singlePocket, cluster, missingTarget, unresolvedExit])
    })
  })

  describe('bounds', () => {
    it('returns a component-bounds stitch line', () => {
      expect(accessor.bounds('bounds')).toBe(bounds)
    })

    it('throws for another stitch-line type', () => {
      expect(() => accessor.bounds('single-pocket')).toThrow()
    })

    it('throws for a missing stitch line', () => {
      expect(() => accessor.bounds('missing')).toThrow()
    })
  })

  describe('tPocket', () => {
    it('returns a T-pocket stitch line', () => {
      expect(accessor.tPocket('single-pocket')).toBe(singlePocket)
    })

    it('throws for another stitch-line type', () => {
      expect(() => accessor.tPocket('bounds')).toThrow()
    })

    it('throws for a missing stitch line', () => {
      expect(() => accessor.tPocket('missing')).toThrow()
    })
  })

  describe('pocketCluster', () => {
    it('returns a pocket-cluster stitch line', () => {
      expect(accessor.pocketCluster('cluster')).toBe(cluster)
    })

    it('throws for another stitch-line type', () => {
      expect(() => accessor.pocketCluster('bounds')).toThrow()
    })

    it('throws for a missing stitch line', () => {
      expect(() => accessor.pocketCluster('missing')).toThrow()
    })
  })

  describe('byOwner', () => {
    it('returns stitch lines owned by the component', () => {
      expect(accessor.byOwner('target')).toEqual([bounds, unresolvedExit])
    })
  })

  describe('defaultEntry', () => {
    it('returns the implicit entry', () => {
      expect(accessor.defaultEntry('bounds')).toEqual({
        type: 'component',
        id: 'target',
        face: 'front',
      })
    })

    it('throws when the implicit entry does not resolve', () => {
      expect(() => accessor.defaultEntry('missing-target')).toThrow()
    })
  })

  describe('entry', () => {
    it('returns the implicit entry when no override is stored', () => {
      expect(accessor.entry('bounds')).toEqual({
        type: 'component',
        id: 'target',
        face: 'front',
      })
    })

    it('throws when the resolved entry does not exist', () => {
      expect(() => accessor.entry('missing-target')).toThrow()
    })
  })

  describe('defaultExit', () => {
    it('returns the default exit', () => {
      expect(accessor.defaultExit('bounds')).toEqual({ type: 'component', id: 'root' })
    })

    it('throws when the default exit cannot be resolved', () => {
      expect(() => accessor.defaultExit('missing-target')).toThrow()
    })
  })

  describe('exit', () => {
    it('returns the default exit when no override is stored', () => {
      expect(accessor.exit('bounds')).toEqual({ type: 'component', id: 'root' })
    })

    it('throws when the stored exit does not resolve', () => {
      expect(() => accessor.exit('unresolved-exit')).toThrow()
    })
  })

  describe('names', () => {
    it('returns the stitch-line names', () => {
      expect(accessor.names()).toEqual(
        new Set(['bounds', 'single-pocket', 'cluster', 'missing-target', 'unresolved-exit']),
      )
    })

    it('returns a new set that cannot change later results', () => {
      const names = accessor.names()
      names.clear()
      names.add('Temporary')
      expect(accessor.names()).toEqual(
        new Set(['bounds', 'single-pocket', 'cluster', 'missing-target', 'unresolved-exit']),
      )
    })

    it('returns no names for an empty assembly', () => {
      const empty = new StitchLineAccessor(
        new OptionalStitchLineAccessor(
          d.assembly({ id: 'assembly' }),
          new OptionalHoleAccessor(d.assembly({ id: 'assembly' })),
          new OptionalComponentAccessor(d.assembly({ id: 'assembly' })),
        ),
        owner,
      )
      expect(empty.names()).toEqual(new Set())
    })
  })

  it('works with all public methods detached', () => {
    const {
      byId,
      stitchLines,
      bounds: getBounds,
      tPocket,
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
      tPocket('single-pocket')
      pocketCluster('cluster')
      byOwner('target')
      defaultEntry('bounds')
      entry('bounds')
      defaultExit('bounds')
      exit('bounds')
      names()
    }).not.toThrow()
  })

  it('does not mutate the assembly', () => {
    const before = structuredClone(assembly)
    accessor.byId('bounds')
    accessor.stitchLines()
    accessor.bounds('bounds')
    accessor.tPocket('single-pocket')
    accessor.pocketCluster('cluster')
    accessor.byOwner('target')
    accessor.defaultEntry('bounds')
    accessor.entry('bounds')
    accessor.defaultExit('bounds')
    accessor.exit('bounds')
    accessor.names()
    expect(assembly).toEqual(before)
  })
})
