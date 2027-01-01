import { describe, expect, it } from 'vitest'
import { d } from '../../testData'
import { BindingAccessor } from './BindingAccessor'
import { OptionalBindingAccessor } from './OptionalBindingAccessor'
import { OptionalComponentAccessor } from './OptionalComponentAccessor'
import { OptionalHoleAccessor } from './OptionalHoleAccessor'
import { OptionalPocketItemAccessor } from './OptionalPocketItemAccessor'
import { OptionalPocketOpeningAccessor } from './OptionalPocketOpeningAccessor'
import { OptionalStitchLineAccessor } from './OptionalStitchLineAccessor'

describe('BindingAccessor', () => {
  const panel = d.panel({ id: 'panel' })
  const first = d.binding({
    id: 'first',
    fields: [d.panelBindingField({ id: 'panel-width', modelId: 'panel', path: 'width' })],
  })
  const second = d.binding({ id: 'second' })
  const assembly = d.assembly({
    id: 'assembly',
    components: [panel],
    bindings: { first, second },
  })
  const component = new OptionalComponentAccessor(assembly)
  const hole = new OptionalHoleAccessor(assembly)
  const optional = new OptionalBindingAccessor(
    assembly,
    component,
    hole,
    new OptionalStitchLineAccessor(assembly, hole, component),
    new OptionalPocketItemAccessor(assembly),
    new OptionalPocketOpeningAccessor(assembly),
  )
  const accessor = new BindingAccessor(optional, { type: 'assembly', id: 'assembly' })

  describe('byId', () => {
    it('returns the matching binding', () => {
      expect(accessor.byId('first')).toBe(first)
    })

    it('throws for a missing binding', () => {
      expect(() => accessor.byId('missing')).toThrow()
    })
  })

  describe('byModel', () => {
    it('returns bindings for the model', () => {
      expect(accessor.byModel('panel')).toEqual([first])
    })
  })

  describe('byPath', () => {
    it('returns bindings for the model path', () => {
      expect(accessor.byPath('panel', 'width')).toEqual([first])
    })
  })

  describe('model', () => {
    it('returns the resolved model', () => {
      expect(accessor.model('panel-binding-field', 'panel')).toBe(panel)
    })

    it('throws for a missing model', () => {
      expect(() => accessor.model('panel-binding-field', 'missing')).toThrow()
    })
  })

  describe('bindings', () => {
    it('returns all bindings in record order', () => {
      expect(accessor.bindings()).toEqual([first, second])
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
