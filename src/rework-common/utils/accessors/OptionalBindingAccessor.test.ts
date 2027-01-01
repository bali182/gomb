import { describe, expect, it } from 'vitest'
import { d } from '../../testData'
import { OptionalBindingAccessor } from './OptionalBindingAccessor'
import { OptionalComponentAccessor } from './OptionalComponentAccessor'
import { OptionalHoleAccessor } from './OptionalHoleAccessor'
import { OptionalPocketItemAccessor } from './OptionalPocketItemAccessor'
import { OptionalPocketOpeningAccessor } from './OptionalPocketOpeningAccessor'
import { OptionalStitchLineAccessor } from './OptionalStitchLineAccessor'

describe('OptionalBindingAccessor', () => {
  const panel = d.panel({ id: 'panel' })
  const frontPocket = d.frontPocket({ id: 'front' })
  const tPocket = d.tPocket({ id: 't-pocket' })
  const hole = d.hole({
    id: 'hole',
    target: { type: 'component-face', id: 'panel', face: 'front' },
  })
  const pocketItem = d.pocketItem({ id: 'item' })
  const recessed = d.recessedPocketOpening({ id: 'recessed' })
  const slanted = d.slantedPocketOpening({ id: 'slanted' })
  const optical = d.opticalIllusionPocketOpening({ id: 'optical' })
  const bounds = d.componentBoundsStitchLine({
    id: 'bounds',
    target: { type: 'component', id: 'panel' },
  })
  const singlePocket = d.tPocketStitchLine({
    id: 'single-pocket',
    target: { type: 'component', id: 't-pocket' },
  })
  const cluster = d.pocketClusterStitchLine({
    id: 'cluster',
    target: { type: 'component-face', id: 'panel', face: 'front' },
  })
  const first = d.binding({
    id: 'first',
    fields: [
      d.panelBindingField({ id: 'panel-width', modelId: 'panel', path: 'width' }),
      d.panelBindingField({ id: 'panel-height', modelId: 'panel', path: 'height' }),
      d.holeBindingField({ id: 'hole-width', modelId: 'hole', path: 'width' }),
    ],
  })
  const second = d.binding({
    id: 'second',
    fields: [d.panelBindingField({ id: 'second-panel-width', modelId: 'panel', path: 'width' })],
  })
  const assembly = d.assembly({
    id: 'assembly',
    components: [panel, frontPocket, tPocket],
    pocketItems: [pocketItem],
    pocketOpenings: [recessed, slanted, optical],
    holes: [hole],
    stitchLines: [bounds, singlePocket, cluster],
    bindings: { first, second },
  })
  const component = new OptionalComponentAccessor(assembly)
  const holes = new OptionalHoleAccessor(assembly)
  const stitchLine = new OptionalStitchLineAccessor(assembly, holes, component)
  const accessor = new OptionalBindingAccessor(
    assembly,
    component,
    holes,
    stitchLine,
    new OptionalPocketItemAccessor(assembly),
    new OptionalPocketOpeningAccessor(assembly),
  )

  describe('byId', () => {
    it('returns the matching binding', () => {
      expect(accessor.byId('first')).toBe(first)
    })

    it('returns undefined for a missing binding', () => {
      expect(accessor.byId('missing')).toBeUndefined()
    })

    it('returns undefined for an inherited record key', () => {
      expect(accessor.byId('toString')).toBeUndefined()
    })
  })

  describe('bindings', () => {
    it('returns all bindings in record order', () => {
      expect(accessor.bindings()).toEqual([first, second])
    })
  })

  describe('byModel', () => {
    it('includes a binding once when multiple fields target the model', () => {
      expect(accessor.byModel('panel')).toEqual([first, second])
    })

    it('returns bindings for a model targeted only by one binding', () => {
      expect(accessor.byModel('hole')).toEqual([first])
    })

    it('returns an empty list for an unknown model', () => {
      expect(accessor.byModel('missing')).toEqual([])
    })
  })

  describe('byPath', () => {
    it('returns bindings targeting the same path on the same model', () => {
      expect(accessor.byPath('panel', 'width')).toEqual([first, second])
    })

    it('separates different paths on the same model', () => {
      expect(accessor.byPath('panel', 'height')).toEqual([first])
    })

    it('separates the same path on different models', () => {
      expect(accessor.byPath('hole', 'width')).toEqual([first])
    })

    it('returns an empty list for an unknown model or path', () => {
      expect(accessor.byPath('hole', 'height')).toEqual([])
    })
  })

  describe('model', () => {
    const fieldType = d.binding({
      id: 'field-type',
      fields: [
        d.recessedPocketOpeningBindingField({
          id: 'recessed-field',
          modelId: 'recessed',
          path: 'recessOuterInset',
        }),
        d.slantedPocketOpeningBindingField({
          id: 'slanted-field',
          modelId: 'slanted',
          path: 'slantOffset',
        }),
        d.opticalIllusionPocketOpeningBindingField({
          id: 'optical-field',
          modelId: 'optical',
          path: 'illusionSide',
        }),
      ],
    })
    const fieldAssembly = d.assembly({
      id: 'assembly',
      components: [panel, frontPocket, tPocket],
      pocketItems: [pocketItem],
      pocketOpenings: [recessed, slanted, optical],
      holes: [hole],
      stitchLines: [bounds, singlePocket, cluster],
      bindings: { fieldType },
    })
    const fieldComponent = new OptionalComponentAccessor(fieldAssembly)
    const fieldHoles = new OptionalHoleAccessor(fieldAssembly)
    const fieldStitchLine = new OptionalStitchLineAccessor(fieldAssembly, fieldHoles, fieldComponent)
    const fieldAccessor = new OptionalBindingAccessor(
      fieldAssembly,
      fieldComponent,
      fieldHoles,
      fieldStitchLine,
      new OptionalPocketItemAccessor(fieldAssembly),
      new OptionalPocketOpeningAccessor(fieldAssembly),
    )

    it('resolves a pocket item', () => {
      expect(fieldAccessor.model('pocket-item-binding-field', 'item')).toBe(pocketItem)
    })

    it('resolves a hole', () => {
      expect(fieldAccessor.model('hole-binding-field', 'hole')).toBe(hole)
    })

    it('resolves a panel', () => {
      expect(fieldAccessor.model('panel-binding-field', 'panel')).toBe(panel)
    })

    it('resolves a front pocket', () => {
      expect(fieldAccessor.model('front-pocket-binding-field', 'front')).toBe(frontPocket)
    })

    it('resolves a T-pocket', () => {
      expect(fieldAccessor.model('t-pocket-binding-field', 't-pocket')).toBe(tPocket)
    })

    it('resolves a recessed pocket opening', () => {
      expect(fieldAccessor.model('recessed-binding-field', 'recessed')).toBe(recessed)
    })

    it('resolves a slanted pocket opening', () => {
      expect(fieldAccessor.model('slanted-binding-field', 'slanted')).toBe(slanted)
    })

    it('resolves an optical-illusion pocket opening', () => {
      expect(fieldAccessor.model('optical-illusion-binding-field', 'optical')).toBe(optical)
    })

    it('resolves a component-bounds stitch line', () => {
      expect(fieldAccessor.model('component-bounds-stitch-line-binding-field', 'bounds')).toBe(bounds)
    })

    it('resolves a T-pocket stitch line', () => {
      expect(fieldAccessor.model('t-pocket-stitch-line-binding-field', 'single-pocket')).toBe(singlePocket)
    })

    it('resolves a pocket-cluster stitch line', () => {
      expect(fieldAccessor.model('pocket-cluster-stitch-line-binding-field', 'cluster')).toBe(cluster)
    })

    it('rejects a pocket-opening subtype mismatch', () => {
      expect(fieldAccessor.model('recessed-binding-field', 'slanted')).toBeUndefined()
    })

    it('rejects a component of the wrong subtype', () => {
      expect(fieldAccessor.model('panel-binding-field', 'front')).toBeUndefined()
    })

    it('returns undefined for a missing model', () => {
      expect(fieldAccessor.model('panel-binding-field', 'missing')).toBeUndefined()
    })
  })

  it('works with all public methods detached', () => {
    const { byId, byModel, byPath, model, bindings } = accessor
    expect(() => {
      byId('first')
      byModel('panel')
      byPath('panel', 'width')
      model('panel-binding-field', 'panel')
      bindings()
    }).not.toThrow()
  })
})
