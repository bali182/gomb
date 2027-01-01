import { describe, expect, it } from 'vitest'
import { d } from '../../testData'
import { ComponentAccessor } from './ComponentAccessor'
import { OptionalComponentAccessor } from './OptionalComponentAccessor'

const owner = { type: 'assembly', id: 'assembly' }

describe('ComponentAccessor', () => {
  describe('byId', () => {
    const panel = d.panel({ id: 'panel' })
    const accessor = new ComponentAccessor(
      new OptionalComponentAccessor(d.assembly({ id: 'assembly', components: [panel] })),
      owner,
    )

    it('returns the matching component', () => {
      expect(accessor.byId('panel')).toBe(panel)
    })

    it('throws for a missing component', () => {
      expect(() => accessor.byId('missing')).toThrow()
    })
  })

  describe('childIds', () => {
    const root = d.panel({
      id: 'root',
      front: d.face({ children: ['first', 'dangling'] }),
    })
    const accessor = new ComponentAccessor(
      new OptionalComponentAccessor(d.assembly({ id: 'assembly', components: [root, d.panel({ id: 'first' })] })),
      owner,
    )

    it('returns stored child IDs', () => {
      expect(accessor.childIds('root', 'front')).toEqual(['first', 'dangling'])
    })

    it('throws for a missing starting component', () => {
      expect(() => accessor.childIds('missing', 'front')).toThrow()
    })
  })

  describe('children', () => {
    const first = d.panel({ id: 'first' })
    const second = d.panel({ id: 'second' })
    const cleanRoot = d.panel({
      id: 'clean-root',
      front: d.face({ children: ['first', 'second'] }),
    })
    const danglingRoot = d.panel({
      id: 'dangling-root',
      front: d.face({ children: ['first', 'dangling'] }),
    })
    const accessor = new ComponentAccessor(
      new OptionalComponentAccessor(
        d.assembly({
          id: 'assembly',
          components: [cleanRoot, danglingRoot, first, second],
        }),
      ),
      owner,
    )

    it('resolves children in source order', () => {
      expect(accessor.children('clean-root', 'front')).toEqual([first, second])
    })

    it('throws when a child ID does not resolve', () => {
      expect(() => accessor.children('dangling-root', 'front')).toThrow()
    })

    it('returns an empty list for a component with no children', () => {
      expect(accessor.children('first', 'front')).toEqual([])
    })

    it('throws for a missing starting component', () => {
      expect(() => accessor.children('missing', 'front')).toThrow()
    })
  })

  describe('root', () => {
    const root = d.panel({ id: 'root' })
    const accessor = new ComponentAccessor(
      new OptionalComponentAccessor(d.assembly({ id: 'assembly', root: 'root', components: [root] })),
      owner,
    )
    const withoutRoot = new ComponentAccessor(
      new OptionalComponentAccessor(d.assembly({ id: 'assembly', components: [d.panel({ id: 'panel' })] })),
      owner,
    )

    it('returns the root panel', () => {
      expect(accessor.root()).toBe(root)
    })

    it('throws when there is no root', () => {
      expect(() => withoutRoot.root()).toThrow()
    })

    it('throws when the root ID references a non-panel', () => {
      const withoutPanel = new ComponentAccessor(
        new OptionalComponentAccessor(
          d.assembly({
            id: 'assembly',
            root: 'front',
            components: [d.frontPocket({ id: 'front' })],
          }),
        ),
        owner,
      )
      expect(() => withoutPanel.root()).toThrow()
    })
  })

  describe('pocket', () => {
    const frontPocket = d.frontPocket({ id: 'front' })
    const tPocket = d.tPocket({ id: 't-pocket' })
    const panel = d.panel({ id: 'panel' })
    const accessor = new ComponentAccessor(
      new OptionalComponentAccessor(d.assembly({ id: 'assembly', components: [frontPocket, tPocket, panel] })),
      owner,
    )

    it('returns front pockets and T-pockets', () => {
      expect(accessor.pocket('front')).toBe(frontPocket)
      expect(accessor.pocket('t-pocket')).toBe(tPocket)
    })

    it('throws for a non-pocket or missing component', () => {
      expect(() => accessor.pocket('panel')).toThrow()
      expect(() => accessor.pocket('missing')).toThrow()
    })
  })

  describe('panel', () => {
    const panel = d.panel({ id: 'panel' })
    const accessor = new ComponentAccessor(
      new OptionalComponentAccessor(
        d.assembly({ id: 'assembly', components: [panel, d.frontPocket({ id: 'front' })] }),
      ),
      owner,
    )

    it('returns a panel', () => {
      expect(accessor.panel('panel')).toBe(panel)
    })

    it('throws for a non-panel or missing component', () => {
      expect(() => accessor.panel('front')).toThrow()
      expect(() => accessor.panel('missing')).toThrow()
    })
  })

  describe('tPocket', () => {
    const tPocket = d.tPocket({ id: 't-pocket' })
    const accessor = new ComponentAccessor(
      new OptionalComponentAccessor(d.assembly({ id: 'assembly', components: [tPocket, d.panel({ id: 'panel' })] })),
      owner,
    )

    it('returns a T-pocket', () => {
      expect(accessor.tPocket('t-pocket')).toBe(tPocket)
    })

    it('throws for a non-T-pocket or missing component', () => {
      expect(() => accessor.tPocket('panel')).toThrow()
      expect(() => accessor.tPocket('missing')).toThrow()
    })
  })

  describe('frontPocket', () => {
    const frontPocket = d.frontPocket({ id: 'front' })
    const accessor = new ComponentAccessor(
      new OptionalComponentAccessor(
        d.assembly({ id: 'assembly', components: [frontPocket, d.panel({ id: 'panel' })] }),
      ),
      owner,
    )

    it('returns a front pocket', () => {
      expect(accessor.frontPocket('front')).toBe(frontPocket)
    })

    it('throws for a non-front-pocket or missing component', () => {
      expect(() => accessor.frontPocket('panel')).toThrow()
      expect(() => accessor.frontPocket('missing')).toThrow()
    })
  })

  describe('parent', () => {
    const root = d.panel({ id: 'root', front: d.face({ children: ['child'] }) })
    const child = d.panel({ id: 'child' })
    const accessor = new ComponentAccessor(
      new OptionalComponentAccessor(d.assembly({ id: 'assembly', components: [root, child] })),
      owner,
    )

    it('returns the parent', () => {
      expect(accessor.parent('child')).toBe(root)
    })

    it('throws for a component without a parent', () => {
      expect(() => accessor.parent('root')).toThrow()
    })

    it('throws for a missing component', () => {
      expect(() => accessor.parent('missing')).toThrow()
    })
  })

  describe('parentFace', () => {
    const root = d.panel({ id: 'root', back: d.face({ children: ['child'] }) })
    const child = d.panel({ id: 'child' })
    const accessor = new ComponentAccessor(
      new OptionalComponentAccessor(d.assembly({ id: 'assembly', components: [root, child] })),
      owner,
    )

    it('returns the hosting face', () => {
      expect(accessor.parentFace('child')).toBe('back')
    })

    it('throws for a component without a parent', () => {
      expect(() => accessor.parentFace('root')).toThrow()
    })

    it('throws for a missing component', () => {
      expect(() => accessor.parentFace('missing')).toThrow()
    })
  })

  describe('ancestorFace', () => {
    const root = d.panel({ id: 'root', front: d.face({ children: ['child'] }) })
    const child = d.panel({ id: 'child', back: d.face({ children: ['grandchild'] }) })
    const grandchild = d.panel({ id: 'grandchild' })
    const accessor = new ComponentAccessor(
      new OptionalComponentAccessor(d.assembly({ id: 'assembly', components: [root, child, grandchild] })),
      owner,
    )

    it('returns the hosting face of an ancestor', () => {
      expect(accessor.ancestorFace('grandchild', 'root')).toBe('front')
    })

    it('throws for equal or non-ancestor IDs', () => {
      expect(() => accessor.ancestorFace('grandchild', 'grandchild')).toThrow()
      expect(() => accessor.ancestorFace('grandchild', 'missing')).toThrow()
    })
  })

  describe('components', () => {
    const first = d.panel({ id: 'first' })
    const second = d.frontPocket({ id: 'second' })
    const accessor = new ComponentAccessor(
      new OptionalComponentAccessor(d.assembly({ id: 'assembly', components: [first, second] })),
      owner,
    )

    it('returns all components', () => {
      expect(accessor.components()).toEqual([first, second])
    })
  })

  describe('pockets', () => {
    const panel = d.panel({ id: 'panel' })
    const frontPocket = d.frontPocket({ id: 'front' })
    const accessor = new ComponentAccessor(
      new OptionalComponentAccessor(d.assembly({ id: 'assembly', components: [panel, frontPocket] })),
      owner,
    )

    it('returns all pockets', () => {
      expect(accessor.pockets()).toEqual([frontPocket])
    })
  })

  describe('tPockets', () => {
    const tPocket = d.tPocket({ id: 't-pocket' })
    const accessor = new ComponentAccessor(
      new OptionalComponentAccessor(d.assembly({ id: 'assembly', components: [d.panel({ id: 'panel' }), tPocket] })),
      owner,
    )

    it('returns all T-pockets', () => {
      expect(accessor.tPockets()).toEqual([tPocket])
    })
  })

  describe('frontPockets', () => {
    const frontPocket = d.frontPocket({ id: 'front' })
    const accessor = new ComponentAccessor(
      new OptionalComponentAccessor(
        d.assembly({ id: 'assembly', components: [d.panel({ id: 'panel' }), frontPocket] }),
      ),
      owner,
    )

    it('returns all front pockets', () => {
      expect(accessor.frontPockets()).toEqual([frontPocket])
    })
  })

  describe('panels', () => {
    const panel = d.panel({ id: 'panel' })
    const accessor = new ComponentAccessor(
      new OptionalComponentAccessor(
        d.assembly({ id: 'assembly', components: [panel, d.frontPocket({ id: 'front' })] }),
      ),
      owner,
    )

    it('returns all panels', () => {
      expect(accessor.panels()).toEqual([panel])
    })
  })

  describe('ancestors', () => {
    const root = d.panel({ id: 'root', front: d.face({ children: ['child'] }) })
    const child = d.panel({ id: 'child', front: d.face({ children: ['grandchild'] }) })
    const grandchild = d.panel({ id: 'grandchild' })
    const detached = d.panel({ id: 'detached' })
    const accessor = new ComponentAccessor(
      new OptionalComponentAccessor(d.assembly({ id: 'assembly', components: [root, child, grandchild, detached] })),
      owner,
    )

    it('returns ancestors', () => {
      expect(accessor.ancestors('grandchild')).toEqual([child, root])
    })

    it('includes the component when requested', () => {
      expect(accessor.ancestors('grandchild', true)).toEqual([grandchild, child, root])
    })

    it('throws for a missing starting component', () => {
      expect(() => accessor.ancestors('missing')).toThrow()
    })

    it('returns no ancestors for a root or detached component', () => {
      expect(accessor.ancestors('root')).toEqual([])
      expect(accessor.ancestors('detached')).toEqual([])
    })

    it('includes the root when requested', () => {
      expect(accessor.ancestors('root', true)).toEqual([root])
    })

    it('throws when includeSelf encounters an unresolved starting component with resolved ancestors', () => {
      const ancestorRoot = d.panel({ id: 'root', front: d.face({ children: ['panel'] }) })
      const panel = d.panel({
        id: 'panel',
        front: d.face({ children: ['missing', 'child'] }),
      })
      const accessorWithDanglingChild = new ComponentAccessor(
        new OptionalComponentAccessor(
          d.assembly({
            id: 'assembly',
            components: [ancestorRoot, panel, d.panel({ id: 'child' })],
          }),
        ),
        owner,
      )
      expect(() => accessorWithDanglingChild.ancestors('missing', true)).toThrow()
    })

    it('stops at parent cycles with and without includeSelf', () => {
      const cyclicRoot = d.panel({ id: 'root' })
      const first = d.panel({ id: 'first', front: d.face({ children: ['second'] }) })
      const second = d.panel({ id: 'second', front: d.face({ children: ['first'] }) })
      const cyclic = new ComponentAccessor(
        new OptionalComponentAccessor(d.assembly({ id: 'assembly', components: [cyclicRoot, first, second] })),
        owner,
      )
      expect(cyclic.ancestors('first')).toEqual([second])
      expect(cyclic.ancestors('first', true)).toEqual([first, second])
    })
  })

  describe('ancestorIds', () => {
    const root = d.panel({ id: 'root', front: d.face({ children: ['child'] }) })
    const child = d.panel({ id: 'child', front: d.face({ children: ['grandchild'] }) })
    const grandchild = d.panel({ id: 'grandchild' })
    const accessor = new ComponentAccessor(
      new OptionalComponentAccessor(d.assembly({ id: 'assembly', components: [root, child, grandchild] })),
      owner,
    )

    it('returns ancestor IDs', () => {
      expect(accessor.ancestorIds('grandchild')).toEqual(['child', 'root'])
    })

    it('returns no IDs for a missing starting component', () => {
      expect(accessor.ancestorIds('missing')).toEqual([])
    })

    it('returns a missing starting ID when includeSelf is requested', () => {
      expect(accessor.ancestorIds('missing', true)).toEqual(['missing'])
    })

    it('returns only the root ID when includeSelf is requested', () => {
      expect(accessor.ancestorIds('root', true)).toEqual(['root'])
    })

    it('stops at parent cycles with and without includeSelf', () => {
      const cyclicRoot = d.panel({ id: 'root' })
      const first = d.panel({ id: 'first', front: d.face({ children: ['second'] }) })
      const second = d.panel({ id: 'second', front: d.face({ children: ['first'] }) })
      const cyclic = new ComponentAccessor(
        new OptionalComponentAccessor(d.assembly({ id: 'assembly', components: [cyclicRoot, first, second] })),
        owner,
      )
      expect(cyclic.ancestorIds('first')).toEqual(['second'])
      expect(cyclic.ancestorIds('first', true)).toEqual(['first', 'second'])
    })

    it('keeps an unresolved starting ID ahead of its resolved ancestors', () => {
      const ancestorRoot = d.panel({ id: 'root', front: d.face({ children: ['panel'] }) })
      const panel = d.panel({
        id: 'panel',
        front: d.face({ children: ['missing', 'child'] }),
      })
      const accessorWithDanglingChild = new ComponentAccessor(
        new OptionalComponentAccessor(
          d.assembly({
            id: 'assembly',
            components: [ancestorRoot, panel, d.panel({ id: 'child' })],
          }),
        ),
        owner,
      )
      expect(accessorWithDanglingChild.ancestorIds('missing', true)).toEqual(['missing', 'panel', 'root'])
    })
  })

  describe('descendants', () => {
    const cleanRoot = d.panel({
      id: 'root',
      front: d.face({ children: ['first', 'second'] }),
    })
    const first = d.panel({ id: 'first' })
    const second = d.panel({ id: 'second' })
    const danglingRoot = d.panel({
      id: 'dangling-root',
      front: d.face({ children: ['first', 'dangling'] }),
    })
    const accessor = new ComponentAccessor(
      new OptionalComponentAccessor(
        d.assembly({ id: 'assembly', components: [cleanRoot, danglingRoot, first, second] }),
      ),
      owner,
    )

    it('returns descendants in pre-order', () => {
      expect(accessor.descendants('root', 'front')).toEqual([first, second])
    })

    it('throws for a missing starting component', () => {
      expect(() => accessor.descendants('missing', 'front')).toThrow()
      expect(() => accessor.descendants('missing', 'front', true)).toThrow()
    })

    it('throws for an unresolved descendant ID', () => {
      expect(() => accessor.descendants('dangling-root', 'front')).toThrow()
    })

    it('includes a leaf component when requested', () => {
      expect(accessor.descendants('first', 'front', true)).toEqual([first])
    })

    it('stops at descendant cycles with and without includeSelf', () => {
      const cyclicRoot = d.panel({ id: 'root', front: d.face({ children: ['first'] }) })
      const cyclicFirst = d.panel({
        id: 'first',
        front: d.face({ children: ['second'] }),
      })
      const second = d.panel({ id: 'second', front: d.face({ children: ['first'] }) })
      const cyclic = new ComponentAccessor(
        new OptionalComponentAccessor(d.assembly({ id: 'assembly', components: [cyclicRoot, cyclicFirst, second] })),
        owner,
      )
      expect(cyclic.descendants('root', 'front')).toEqual([cyclicFirst, second])
      expect(cyclic.descendants('root', 'front', true)).toEqual([cyclicRoot, cyclicFirst, second])
    })
  })

  describe('descendantIds', () => {
    const root = d.panel({ id: 'root', front: d.face({ children: ['first'] }) })
    const first = d.panel({ id: 'first' })
    const accessor = new ComponentAccessor(
      new OptionalComponentAccessor(d.assembly({ id: 'assembly', components: [root, first] })),
      owner,
    )

    it('returns descendant IDs', () => {
      expect(accessor.descendantIds('root', 'front')).toEqual(['first'])
    })

    it('returns no IDs for a missing starting component', () => {
      expect(accessor.descendantIds('missing', 'front')).toEqual([])
    })

    it('returns a missing starting ID when includeSelf is requested', () => {
      expect(accessor.descendantIds('missing', 'front', true)).toEqual(['missing'])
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
      const shared = new ComponentAccessor(
        new OptionalComponentAccessor(
          d.assembly({
            id: 'assembly',
            components: [sharedRoot, first, second, d.panel({ id: 'shared' }), d.panel({ id: 'leaf' })],
          }),
        ),
        owner,
      )
      expect(shared.descendantIds('root', 'front')).toEqual(['first', 'shared', 'second', 'leaf'])
    })

    it('stops at descendant cycles with and without includeSelf', () => {
      const cyclicRoot = d.panel({ id: 'root', front: d.face({ children: ['first'] }) })
      const first = d.panel({ id: 'first', front: d.face({ children: ['second'] }) })
      const second = d.panel({ id: 'second', front: d.face({ children: ['first'] }) })
      const cyclic = new ComponentAccessor(
        new OptionalComponentAccessor(d.assembly({ id: 'assembly', components: [cyclicRoot, first, second] })),
        owner,
      )
      expect(cyclic.descendantIds('root', 'front')).toEqual(['first', 'second'])
      expect(cyclic.descendantIds('root', 'front', true)).toEqual(['root', 'first', 'second'])
    })
  })

  describe('layers', () => {
    const root = d.panel({
      id: 'root',
      front: d.face({ children: ['child'] }),
    })
    const child = d.panel({ id: 'child' })
    const accessor = new ComponentAccessor(
      new OptionalComponentAccessor(d.assembly({ id: 'assembly', components: [root, child] })),
      owner,
    )

    it('returns layer components', () => {
      expect(accessor.layers('root', 'front')).toEqual([root, child])
    })

    it('returns no layers for an unmodeled face', () => {
      expect(accessor.layers('root', 'back')).toEqual([])
    })

    it('throws for a missing starting component', () => {
      expect(() => accessor.layers('missing', 'front')).toThrow()
    })
  })

  describe('layerIds', () => {
    const root = d.panel({ id: 'root', front: d.face({ children: ['child'] }) })
    const child = d.panel({ id: 'child' })
    const accessor = new ComponentAccessor(
      new OptionalComponentAccessor(d.assembly({ id: 'assembly', components: [root, child] })),
      owner,
    )

    it('returns layer IDs', () => {
      expect(accessor.layerIds('root', 'front')).toEqual(['root', 'child'])
    })

    it('throws for a missing starting component', () => {
      expect(() => accessor.layerIds('missing', 'front')).toThrow()
    })
  })

  describe('names', () => {
    const first = d.panel({ id: 'first', name: 'Shared' })
    const second = d.frontPocket({ id: 'second', name: 'Shared' })
    const accessor = new ComponentAccessor(
      new OptionalComponentAccessor(d.assembly({ id: 'assembly', components: [first, second] })),
      owner,
    )

    it('returns unique component names', () => {
      expect(accessor.names()).toEqual(new Set(['Shared']))
    })

    it('includes the root name and handles an empty assembly', () => {
      const root = d.panel({ id: 'root', name: 'Root' })
      const withRoot = new ComponentAccessor(
        new OptionalComponentAccessor(d.assembly({ id: 'assembly', root: 'root', components: [root] })),
        owner,
      )
      expect(withRoot.names()).toEqual(new Set(['Root']))
      const empty = new ComponentAccessor(new OptionalComponentAccessor(d.assembly({ id: 'assembly' })), owner)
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
    const accessor = new ComponentAccessor(new OptionalComponentAccessor(assembly), owner)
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
    const accessor = new ComponentAccessor(new OptionalComponentAccessor(assembly), owner)
    accessor.children('root', 'front')
    accessor.descendants('root', 'both')
    accessor.layers('root', 'back')
    accessor.ancestors('solid')
    accessor.names()
    expect(assembly).toEqual(before)
  })
})
