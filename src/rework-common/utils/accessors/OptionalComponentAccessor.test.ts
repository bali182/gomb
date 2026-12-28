import { describe, expect, it } from 'vitest'
import { d } from '../../testData'
import { OptionalComponentAccessor } from './OptionalComponentAccessor'

describe('OptionalComponentAccessor', () => {
  describe('byId', () => {
    const panel = d.panel({ id: 'panel' })
    const accessor = new OptionalComponentAccessor(d.assembly({ id: 'assembly', components: [panel] }))

    it('returns the matching component', () => {
      expect(accessor.byId('panel')).toBe(panel)
    })

    it('returns undefined for a missing component', () => {
      expect(accessor.byId('missing')).toBeUndefined()
    })

    it('returns undefined for an inherited record key', () => {
      expect(accessor.byId('toString')).toBeUndefined()
    })
  })

  describe('childIds', () => {
    const root = d.panel({
      id: 'root',
      front: d.face({ children: ['first', 'second', 'dangling'] }),
      back: d.face({ children: ['back'] }),
    })
    const second = d.panel({ id: 'second' })
    const tPocket = d.tPocket({
      id: 't-pocket',
      front: d.face({ children: ['ignored'] }),
    })
    const accessor = new OptionalComponentAccessor(
      d.assembly({
        id: 'assembly',
        components: [root, d.panel({ id: 'first' }), second, d.panel({ id: 'back' }), tPocket],
      }),
    )

    it('returns stored child IDs in source order', () => {
      expect(accessor.childIds('root', 'front')).toEqual(['first', 'second', 'dangling'])
    })

    it('returns the children of a modeled back face', () => {
      expect(accessor.childIds('root', 'back')).toEqual(['back'])
    })

    it('returns no children for an unmodeled face', () => {
      expect(accessor.childIds('second', 'back')).toEqual([])
    })

    it('returns no children for a T-pocket', () => {
      expect(accessor.childIds('t-pocket', 'front')).toEqual([])
    })

    it('returns no children for a missing component', () => {
      expect(accessor.childIds('missing', 'front')).toEqual([])
    })
  })

  describe('children', () => {
    const root = d.panel({
      id: 'root',
      front: d.face({ children: ['first', 'dangling', 'second'] }),
    })
    const first = d.panel({ id: 'first' })
    const second = d.panel({ id: 'second' })
    const tPocket = d.tPocket({ id: 't-pocket' })
    const accessor = new OptionalComponentAccessor(
      d.assembly({
        id: 'assembly',
        components: [root, first, second, tPocket],
      }),
    )

    it('resolves children in source order and omits unresolved IDs', () => {
      expect(accessor.children('root', 'front')).toEqual([first, second])
    })

    it('returns no children for a T-pocket', () => {
      expect(accessor.children('t-pocket', 'front')).toEqual([])
    })

    it('returns no children for an unmodeled face', () => {
      expect(accessor.children('first', 'back')).toEqual([])
    })

    it('returns no children for a modeled face with no children', () => {
      expect(accessor.children('first', 'front')).toEqual([])
    })

    it('returns no children for a missing component', () => {
      expect(accessor.children('missing', 'front')).toEqual([])
    })
  })

  describe('root', () => {
    it('returns the root panel', () => {
      const root = d.panel({ id: 'root' })
      const accessor = new OptionalComponentAccessor(d.assembly({ id: 'assembly', root: 'root', components: [root] }))
      expect(accessor.root()).toBe(root)
    })

    it('returns undefined when the assembly has no root', () => {
      const accessor = new OptionalComponentAccessor(
        d.assembly({ id: 'assembly', components: [d.panel({ id: 'panel' })] }),
      )
      expect(accessor.root()).toBeUndefined()
    })

    it('returns undefined when the root ID references a non-panel', () => {
      const frontPocket = d.frontPocket({ id: 'front' })
      const accessor = new OptionalComponentAccessor(
        d.assembly({ id: 'assembly', root: 'front', components: [frontPocket] }),
      )
      expect(accessor.root()).toBeUndefined()
    })
  })

  describe('pocket', () => {
    const frontPocket = d.frontPocket({ id: 'front' })
    const tPocket = d.tPocket({ id: 't-pocket' })
    const panel = d.panel({ id: 'panel' })
    const accessor = new OptionalComponentAccessor(
      d.assembly({ id: 'assembly', components: [frontPocket, tPocket, panel] }),
    )

    it('returns a front pocket', () => {
      expect(accessor.pocket('front')).toBe(frontPocket)
    })

    it('returns a T-pocket', () => {
      expect(accessor.pocket('t-pocket')).toBe(tPocket)
    })

    it('returns undefined for a non-pocket', () => {
      expect(accessor.pocket('panel')).toBeUndefined()
    })

    it('returns undefined for a missing component', () => {
      expect(accessor.pocket('missing')).toBeUndefined()
    })
  })

  describe('panel', () => {
    const panel = d.panel({ id: 'panel' })
    const accessor = new OptionalComponentAccessor(
      d.assembly({ id: 'assembly', components: [panel, d.frontPocket({ id: 'front' })] }),
    )

    it('returns a panel', () => {
      expect(accessor.panel('panel')).toBe(panel)
    })

    it('returns undefined for a non-panel', () => {
      expect(accessor.panel('front')).toBeUndefined()
    })

    it('returns undefined for a missing component', () => {
      expect(accessor.panel('missing')).toBeUndefined()
    })
  })

  describe('tPocket', () => {
    const tPocket = d.tPocket({ id: 't-pocket' })
    const accessor = new OptionalComponentAccessor(
      d.assembly({ id: 'assembly', components: [tPocket, d.panel({ id: 'panel' })] }),
    )

    it('returns a T-pocket', () => {
      expect(accessor.tPocket('t-pocket')).toBe(tPocket)
    })

    it('returns undefined for a non-T-pocket', () => {
      expect(accessor.tPocket('panel')).toBeUndefined()
    })

    it('returns undefined for a missing component', () => {
      expect(accessor.tPocket('missing')).toBeUndefined()
    })
  })

  describe('frontPocket', () => {
    const frontPocket = d.frontPocket({ id: 'front' })
    const accessor = new OptionalComponentAccessor(
      d.assembly({ id: 'assembly', components: [frontPocket, d.panel({ id: 'panel' })] }),
    )

    it('returns a front pocket', () => {
      expect(accessor.frontPocket('front')).toBe(frontPocket)
    })

    it('returns undefined for a non-front-pocket', () => {
      expect(accessor.frontPocket('panel')).toBeUndefined()
    })

    it('returns undefined for a missing component', () => {
      expect(accessor.frontPocket('missing')).toBeUndefined()
    })
  })

  describe('parent', () => {
    const root = d.panel({
      id: 'root',
      front: d.face({ children: ['front-child'] }),
      back: d.face({ children: ['back-child'] }),
    })
    const frontChild = d.panel({ id: 'front-child' })
    const backChild = d.panel({ id: 'back-child' })
    const accessor = new OptionalComponentAccessor(
      d.assembly({ id: 'assembly', components: [root, frontChild, backChild] }),
    )

    it('returns the parent of a component hosted on the front face', () => {
      expect(accessor.parent('front-child')).toBe(root)
    })

    it('returns the parent of a component hosted on the back face', () => {
      expect(accessor.parent('back-child')).toBe(root)
    })

    it('returns undefined for a component without a parent', () => {
      expect(accessor.parent('root')).toBeUndefined()
    })

    it('returns undefined for a missing component', () => {
      expect(accessor.parent('missing')).toBeUndefined()
    })
  })

  describe('parentFace', () => {
    const root = d.panel({
      id: 'root',
      front: d.face({ children: ['front-child'] }),
      back: d.face({ children: ['back-child'] }),
    })
    const accessor = new OptionalComponentAccessor(
      d.assembly({
        id: 'assembly',
        components: [root, d.panel({ id: 'front-child' }), d.panel({ id: 'back-child' })],
      }),
    )

    it('returns the front face of the immediate parent', () => {
      expect(accessor.parentFace('front-child')).toBe('front')
    })

    it('returns the back face of the immediate parent', () => {
      expect(accessor.parentFace('back-child')).toBe('back')
    })

    it('returns undefined for a component without a parent', () => {
      expect(accessor.parentFace('root')).toBeUndefined()
    })

    it('returns undefined for a missing component', () => {
      expect(accessor.parentFace('missing')).toBeUndefined()
    })
  })

  describe('ancestorFace', () => {
    const root = d.panel({ id: 'root', front: d.face({ children: ['child'] }) })
    const child = d.panel({
      id: 'child',
      back: d.face({ children: ['grandchild'] }),
    })
    const grandchild = d.panel({ id: 'grandchild' })
    const sibling = d.panel({ id: 'sibling' })
    const accessor = new OptionalComponentAccessor(
      d.assembly({ id: 'assembly', components: [root, child, grandchild, sibling] }),
    )

    it('returns the hosting face of a direct ancestor', () => {
      expect(accessor.ancestorFace('grandchild', 'child')).toBe('back')
    })

    it('returns the hosting face of a deeper ancestor', () => {
      expect(accessor.ancestorFace('grandchild', 'root')).toBe('front')
    })

    it('returns undefined for equal IDs', () => {
      expect(accessor.ancestorFace('grandchild', 'grandchild')).toBeUndefined()
    })

    it('returns undefined for a non-ancestor', () => {
      expect(accessor.ancestorFace('grandchild', 'sibling')).toBeUndefined()
    })

    it('returns undefined for a missing starting component', () => {
      expect(accessor.ancestorFace('missing', 'root')).toBeUndefined()
    })

    it('returns undefined when the ancestor chain cycles', () => {
      const unrelatedRoot = d.panel({ id: 'root' })
      const first = d.panel({ id: 'first', front: d.face({ children: ['second'] }) })
      const second = d.panel({ id: 'second', front: d.face({ children: ['first'] }) })
      const cyclic = new OptionalComponentAccessor(
        d.assembly({ id: 'assembly', components: [unrelatedRoot, first, second] }),
      )
      expect(cyclic.ancestorFace('first', 'root')).toBeUndefined()
    })
  })

  describe('components', () => {
    const first = d.panel({ id: 'first' })
    const second = d.frontPocket({ id: 'second' })
    const accessor = new OptionalComponentAccessor(d.assembly({ id: 'assembly', components: [second, first] }))

    it('returns all components in record order', () => {
      expect(accessor.components()).toEqual([second, first])
    })
  })

  describe('pockets', () => {
    const panel = d.panel({ id: 'panel' })
    const frontPocket = d.frontPocket({ id: 'front' })
    const tPocket = d.tPocket({ id: 't-pocket' })
    const accessor = new OptionalComponentAccessor(
      d.assembly({ id: 'assembly', components: [panel, tPocket, frontPocket] }),
    )

    it('returns pockets in component record order', () => {
      expect(accessor.pockets()).toEqual([tPocket, frontPocket])
    })
  })

  describe('tPockets', () => {
    const tPocket = d.tPocket({ id: 't-pocket' })
    const accessor = new OptionalComponentAccessor(
      d.assembly({
        id: 'assembly',
        components: [d.frontPocket({ id: 'front' }), tPocket, d.panel({ id: 'panel' })],
      }),
    )

    it('returns T-pockets in component record order', () => {
      expect(accessor.tPockets()).toEqual([tPocket])
    })
  })

  describe('frontPockets', () => {
    const frontPocket = d.frontPocket({ id: 'front' })
    const accessor = new OptionalComponentAccessor(
      d.assembly({
        id: 'assembly',
        components: [d.tPocket({ id: 't-pocket' }), frontPocket, d.panel({ id: 'panel' })],
      }),
    )

    it('returns front pockets in component record order', () => {
      expect(accessor.frontPockets()).toEqual([frontPocket])
    })
  })

  describe('panels', () => {
    const first = d.panel({ id: 'first' })
    const second = d.panel({ id: 'second' })
    const accessor = new OptionalComponentAccessor(
      d.assembly({
        id: 'assembly',
        components: [first, d.frontPocket({ id: 'front' }), second],
      }),
    )

    it('returns panels in component record order', () => {
      expect(accessor.panels()).toEqual([first, second])
    })
  })

  describe('ancestors', () => {
    const root = d.panel({ id: 'root', front: d.face({ children: ['child'] }) })
    const child = d.panel({ id: 'child', front: d.face({ children: ['grandchild'] }) })
    const grandchild = d.panel({ id: 'grandchild' })
    const detached = d.panel({ id: 'detached' })
    const accessor = new OptionalComponentAccessor(
      d.assembly({ id: 'assembly', components: [root, child, grandchild, detached] }),
    )

    it('returns ancestors from parent to root', () => {
      expect(accessor.ancestors('grandchild')).toEqual([child, root])
    })

    it('includes the component when requested', () => {
      expect(accessor.ancestors('grandchild', true)).toEqual([grandchild, child, root])
    })

    it('returns an empty list for a missing component', () => {
      expect(accessor.ancestors('missing')).toEqual([])
    })

    it('returns no ancestors for a root or detached component', () => {
      expect(accessor.ancestors('root')).toEqual([])
      expect(accessor.ancestors('detached')).toEqual([])
    })

    it('includes the root when requested', () => {
      expect(accessor.ancestors('root', true)).toEqual([root])
    })

    it('filters an unresolved starting ID but keeps its resolved ancestors', () => {
      const ancestorRoot = d.panel({ id: 'root', front: d.face({ children: ['panel'] }) })
      const panel = d.panel({
        id: 'panel',
        front: d.face({ children: ['missing', 'child'] }),
      })
      const child = d.panel({ id: 'child' })
      const unresolved = new OptionalComponentAccessor(
        d.assembly({ id: 'assembly', components: [ancestorRoot, panel, child] }),
      )
      expect(unresolved.ancestors('missing', true)).toEqual([panel, ancestorRoot])
    })

    it('stops at parent cycles with and without includeSelf', () => {
      const cyclicRoot = d.panel({ id: 'root' })
      const first = d.panel({ id: 'first', front: d.face({ children: ['second'] }) })
      const second = d.panel({ id: 'second', front: d.face({ children: ['first'] }) })
      const cyclic = new OptionalComponentAccessor(
        d.assembly({ id: 'assembly', components: [cyclicRoot, first, second] }),
      )
      expect(cyclic.ancestors('first')).toEqual([second])
      expect(cyclic.ancestors('first', true)).toEqual([first, second])
    })
  })

  describe('ancestorIds', () => {
    const root = d.panel({ id: 'root', front: d.face({ children: ['child'] }) })
    const child = d.panel({ id: 'child', front: d.face({ children: ['grandchild'] }) })
    const grandchild = d.panel({ id: 'grandchild' })
    const accessor = new OptionalComponentAccessor(
      d.assembly({ id: 'assembly', components: [root, child, grandchild] }),
    )

    it('returns ancestor IDs from parent to root', () => {
      expect(accessor.ancestorIds('grandchild')).toEqual(['child', 'root'])
    })

    it('includes the component ID when requested', () => {
      expect(accessor.ancestorIds('grandchild', true)).toEqual(['grandchild', 'child', 'root'])
    })

    it('returns an empty list for a missing component', () => {
      expect(accessor.ancestorIds('missing')).toEqual([])
    })

    it('returns a missing starting ID when includeSelf is requested', () => {
      expect(accessor.ancestorIds('missing', true)).toEqual(['missing'])
    })

    it('keeps an unresolved starting ID ahead of its resolved ancestors', () => {
      const ancestorRoot = d.panel({ id: 'root', front: d.face({ children: ['panel'] }) })
      const panel = d.panel({
        id: 'panel',
        front: d.face({ children: ['missing', 'child'] }),
      })
      const child = d.panel({ id: 'child' })
      const unresolved = new OptionalComponentAccessor(
        d.assembly({ id: 'assembly', components: [ancestorRoot, panel, child] }),
      )
      expect(unresolved.ancestorIds('missing', true)).toEqual(['missing', 'panel', 'root'])
    })

    it('returns only the root ID when includeSelf is requested', () => {
      expect(accessor.ancestorIds('root', true)).toEqual(['root'])
    })

    it('stops at a parent cycle', () => {
      const unrelatedRoot = d.panel({ id: 'root' })
      const first = d.panel({ id: 'first', front: d.face({ children: ['second'] }) })
      const second = d.panel({ id: 'second', front: d.face({ children: ['first'] }) })
      const cyclic = new OptionalComponentAccessor(
        d.assembly({ id: 'assembly', components: [unrelatedRoot, first, second] }),
      )
      expect(cyclic.ancestorIds('first')).toEqual(['second'])
      expect(cyclic.ancestorIds('first', true)).toEqual(['first', 'second'])
    })
  })

  describe('descendants', () => {
    const root = d.panel({
      id: 'root',
      front: d.face({ children: ['first'] }),
    })
    const first = d.panel({
      id: 'first',
      front: d.face({ children: ['second'] }),
      back: d.face({ children: ['back'] }),
    })
    const second = d.panel({ id: 'second' })
    const back = d.panel({ id: 'back' })
    const accessor = new OptionalComponentAccessor(
      d.assembly({ id: 'assembly', components: [root, first, second, back] }),
    )

    it('returns descendants in pre-order', () => {
      expect(accessor.descendants('root', 'both')).toEqual([first, second, back])
    })

    it('includes the component when requested', () => {
      expect(accessor.descendants('root', 'front', true)).toEqual([root, first, second])
    })

    it('omits unresolved descendant IDs', () => {
      const danglingRoot = d.panel({
        id: 'root',
        front: d.face({ children: ['first', 'dangling'] }),
      })
      const danglingAccessor = new OptionalComponentAccessor(
        d.assembly({ id: 'assembly', components: [danglingRoot, d.panel({ id: 'first' })] }),
      )
      expect(danglingAccessor.descendants('root', 'front')).toEqual([danglingAccessor.byId('first')])
    })

    it('returns the component for a leaf when includeSelf is requested', () => {
      expect(accessor.descendants('second', 'front', true)).toEqual([second])
    })

    it('returns no descendants for a missing component even with includeSelf', () => {
      expect(accessor.descendants('missing', 'front', true)).toEqual([])
    })

    it('stops at descendant cycles with and without includeSelf', () => {
      const cyclicRoot = d.panel({ id: 'root', front: d.face({ children: ['first'] }) })
      const first = d.panel({ id: 'first', front: d.face({ children: ['second'] }) })
      const second = d.panel({ id: 'second', front: d.face({ children: ['first'] }) })
      const cyclic = new OptionalComponentAccessor(
        d.assembly({ id: 'assembly', components: [cyclicRoot, first, second] }),
      )
      expect(cyclic.descendants('root', 'front')).toEqual([first, second])
      expect(cyclic.descendants('root', 'front', true)).toEqual([cyclicRoot, first, second])
    })

    it('deduplicates a descendant shared by multiple branches', () => {
      const sharedRoot = d.panel({
        id: 'root',
        front: d.face({ children: ['first', 'second'] }),
      })
      const first = d.panel({ id: 'first', front: d.face({ children: ['shared'] }) })
      const second = d.panel({
        id: 'second',
        front: d.face({ children: ['shared', 'leaf'] }),
      })
      const shared = d.panel({ id: 'shared' })
      const leaf = d.panel({ id: 'leaf' })
      const sharedAccessor = new OptionalComponentAccessor(
        d.assembly({
          id: 'assembly',
          components: [sharedRoot, first, second, shared, leaf],
        }),
      )
      expect(sharedAccessor.descendants('root', 'front')).toEqual([first, shared, second, leaf])
    })
  })

  describe('descendantIds', () => {
    const root = d.panel({
      id: 'root',
      front: d.face({ children: ['a', 'b'] }),
      back: d.face({ children: ['back-a'] }),
    })
    const a = d.panel({
      id: 'a',
      front: d.face({ children: ['a-front'] }),
      back: d.face({ children: ['a-back'] }),
    })
    const b = d.panel({
      id: 'b',
      front: d.face({ children: ['b-front'] }),
      back: d.face({ children: ['b-back'] }),
    })
    const backA = d.panel({
      id: 'back-a',
      front: d.face({ children: ['back-front'] }),
    })
    const accessor = new OptionalComponentAccessor(
      d.assembly({
        id: 'assembly',
        components: [
          root,
          a,
          d.panel({ id: 'a-front' }),
          d.panel({ id: 'a-back' }),
          b,
          d.panel({ id: 'b-front' }),
          d.panel({ id: 'b-back' }),
          backA,
          d.panel({ id: 'back-front' }),
        ],
      }),
    )

    it('follows only front faces', () => {
      expect(accessor.descendantIds('root', 'front')).toEqual(['a', 'a-front', 'b', 'b-front'])
    })

    it('follows only back faces', () => {
      expect(accessor.descendantIds('root', 'back')).toEqual(['back-a'])
    })

    it('visits front children before back children for both', () => {
      expect(accessor.descendantIds('root', 'both')).toEqual([
        'a',
        'a-front',
        'a-back',
        'b',
        'b-front',
        'b-back',
        'back-a',
        'back-front',
      ])
    })

    it('includes the component when requested', () => {
      expect(accessor.descendantIds('root', 'both', true)[0]).toBe('root')
    })

    it('returns only the starting ID for a leaf when includeSelf is requested', () => {
      expect(accessor.descendantIds('a-front', 'both', true)).toEqual(['a-front'])
    })

    it('returns a missing starting ID when includeSelf is requested', () => {
      expect(accessor.descendantIds('missing', 'both', true)).toEqual(['missing'])
    })

    it('deduplicates a descendant shared by multiple branches', () => {
      const sharedRoot = d.panel({
        id: 'root',
        front: d.face({ children: ['first', 'second'] }),
      })
      const first = d.panel({ id: 'first', front: d.face({ children: ['shared'] }) })
      const second = d.panel({
        id: 'second',
        front: d.face({ children: ['shared', 'leaf'] }),
      })
      const sharedAccessor = new OptionalComponentAccessor(
        d.assembly({
          id: 'assembly',
          components: [sharedRoot, first, second, d.panel({ id: 'shared' }), d.panel({ id: 'leaf' })],
        }),
      )
      expect(sharedAccessor.descendantIds('root', 'front')).toEqual(['first', 'shared', 'second', 'leaf'])
    })

    it('stops at cycles', () => {
      const cyclicRoot = d.panel({
        id: 'root',
        front: d.face({ children: ['first'] }),
      })
      const first = d.panel({ id: 'first', front: d.face({ children: ['second'] }) })
      const second = d.panel({ id: 'second', front: d.face({ children: ['first'] }) })
      const cyclic = new OptionalComponentAccessor(
        d.assembly({ id: 'assembly', components: [cyclicRoot, first, second] }),
      )
      expect(cyclic.descendantIds('root', 'front')).toEqual(['first', 'second'])
      expect(cyclic.descendantIds('root', 'front', true)).toEqual(['root', 'first', 'second'])
    })
  })

  describe('layers', () => {
    const root = d.panel({
      id: 'root',
      front: d.face({ children: ['front-a', 'front-b'] }),
      back: d.face({ children: ['back-a'] }),
    })
    const frontA = d.panel({
      id: 'front-a',
      front: d.face({ children: ['nested-front'] }),
      back: d.face({ children: ['nested-back'] }),
    })
    const nestedFront = d.panel({ id: 'nested-front' })
    const nestedBack = d.panel({ id: 'nested-back' })
    const frontB = d.panel({ id: 'front-b' })
    const backA = d.panel({
      id: 'back-a',
      front: d.face({ children: ['back-child'] }),
    })
    const backChild = d.panel({ id: 'back-child' })
    const accessor = new OptionalComponentAccessor(
      d.assembly({
        id: 'assembly',
        components: [root, frontA, nestedFront, nestedBack, frontB, backA, backChild],
      }),
    )

    it('resolves the draw order from the front face', () => {
      expect(accessor.layers('root', 'front')).toEqual([
        backA,
        backChild,
        root,
        nestedBack,
        frontA,
        nestedFront,
        frontB,
      ])
    })

    it('resolves the draw order from the back face', () => {
      expect(accessor.layers('root', 'back')).toEqual([frontB, nestedBack, frontA, nestedFront, root, backA, backChild])
    })

    it('resolves the draw order for a nested component', () => {
      expect(accessor.layers('front-a', 'back')).toEqual([nestedFront, frontA, nestedBack])
    })

    it('returns no layers for an unmodeled face', () => {
      expect(accessor.layers('front-b', 'back')).toEqual([])
    })

    it('returns no layers for a missing component', () => {
      expect(accessor.layers('missing', 'front')).toEqual([])
    })
  })

  describe('layerIds', () => {
    const root = d.panel({
      id: 'root',
      front: d.face({ children: ['layout', 't-pocket'] }),
    })
    const layout = d.panel({
      id: 'layout',
      material: false,
      front: d.face({ children: ['solid'] }),
      back: d.face({ children: ['solid-back'] }),
    })
    const solid = d.panel({ id: 'solid' })
    const solidBack = d.panel({ id: 'solid-back' })
    const tPocket = d.tPocket({
      id: 't-pocket',
      front: d.face({ children: ['ignored'] }),
    })
    const accessor = new OptionalComponentAccessor(
      d.assembly({
        id: 'assembly',
        components: [root, layout, solid, solidBack, tPocket],
      }),
    )

    it('returns layer IDs in draw order', () => {
      expect(accessor.layerIds('root', 'front')).toEqual(['root', 'solid-back', 'solid', 't-pocket'])
    })

    it('omits a material-less panel while keeping its children', () => {
      expect(accessor.layerIds('layout', 'back')).toEqual(['solid', 'solid-back'])
    })

    it('ignores T-pocket children', () => {
      expect(accessor.layerIds('t-pocket', 'front')).toEqual(['t-pocket'])
    })

    it('returns an empty list for an unmodeled face', () => {
      expect(accessor.layerIds('root', 'back')).toEqual([])
    })

    it('returns an empty list for a missing component', () => {
      expect(accessor.layerIds('missing', 'front')).toEqual([])
    })

    it('recomputes equal lists on repeated calls', () => {
      const first = accessor.layerIds('root', 'front')
      const second = accessor.layerIds('root', 'front')
      expect(second).toEqual(first)
      expect(second).not.toBe(first)
    })
  })

  describe('names', () => {
    const first = d.panel({ id: 'first', name: 'Shared' })
    const second = d.frontPocket({ id: 'second', name: 'Shared' })
    const accessor = new OptionalComponentAccessor(d.assembly({ id: 'assembly', components: [first, second] }))

    it('returns the unique component names', () => {
      expect(accessor.names()).toEqual(new Set(['Shared']))
    })

    it('includes the root component name', () => {
      const root = d.panel({ id: 'root', name: 'Root' })
      const withRoot = new OptionalComponentAccessor(d.assembly({ id: 'assembly', root: 'root', components: [root] }))
      expect(withRoot.names()).toEqual(new Set(['Root']))
    })

    it('returns a new set that cannot change later results', () => {
      const names = accessor.names()
      names.clear()
      names.add('Temporary')
      expect(accessor.names()).toEqual(new Set(['Shared']))
    })

    it('returns no names for an empty assembly', () => {
      const empty = new OptionalComponentAccessor(d.assembly({ id: 'assembly' }))
      expect(empty.names()).toEqual(new Set())
    })
  })

  it('works with all public methods detached', () => {
    const rootPanel = d.panel({ id: 'root', front: d.face({ children: ['child'] }) })
    const child = d.panel({ id: 'child' })
    const frontPocket = d.frontPocket({ id: 'front' })
    const tPocket = d.tPocket({ id: 't-pocket' })
    const assembly = d.assembly({
      id: 'assembly',
      root: 'root',
      components: [rootPanel, child, frontPocket, tPocket],
    })
    const accessor = new OptionalComponentAccessor(assembly)
    const {
      byId,
      childIds,
      children,
      root,
      pocket,
      panel,
      tPocket: getTPocket,
      frontPocket: getFrontPocket,
      parent,
      parentFace,
      ancestorFace,
      components,
      pockets,
      tPockets,
      frontPockets,
      panels,
      ancestors,
      ancestorIds,
      descendants,
      descendantIds,
      layers,
      layerIds,
      names,
    } = accessor
    expect(() => {
      byId('child')
      childIds('root', 'front')
      children('root', 'front')
      root()
      pocket('front')
      panel('root')
      getTPocket('t-pocket')
      getFrontPocket('front')
      parent('child')
      parentFace('child')
      ancestorFace('child', 'root')
      components()
      pockets()
      tPockets()
      frontPockets()
      panels()
      ancestors('child')
      ancestorIds('child')
      descendants('root', 'both')
      descendantIds('root', 'both')
      layers('root', 'front')
      layerIds('root', 'front')
      names()
    }).not.toThrow()
  })

  it('does not mutate the assembly', () => {
    const root = d.panel({
      id: 'root',
      front: d.face({ children: ['layout'] }),
      back: d.face({ children: ['back'] }),
    })
    const layout = d.panel({
      id: 'layout',
      material: false,
      front: d.face({ children: ['solid'] }),
    })
    const assembly = d.assembly({
      id: 'assembly',
      components: [root, layout, d.panel({ id: 'solid' }), d.panel({ id: 'back' })],
    })
    const before = structuredClone(assembly)
    const accessor = new OptionalComponentAccessor(assembly)
    accessor.children('root', 'front')
    accessor.descendants('root', 'both')
    accessor.layers('root', 'back')
    accessor.ancestors('solid')
    expect(assembly).toEqual(before)
  })
})
