import { describe, expect, it } from 'vitest'
import { d } from '../../testData'
import { OptionalHoleAccessor } from './OptionalHoleAccessor'

describe('OptionalHoleAccessor', () => {
  const first = d.hole({ id: 'first', name: 'Shared' })
  const second = d.hole({ id: 'second', name: 'Shared' })
  const accessor = new OptionalHoleAccessor(d.assembly({ id: 'assembly', holes: [first, second] }))

  describe('byId', () => {
    it('returns the matching hole', () => {
      expect(accessor.byId('first')).toBe(first)
    })

    it('returns undefined for a missing hole', () => {
      expect(accessor.byId('missing')).toBeUndefined()
    })
  })

  describe('names', () => {
    it('returns the unique hole names', () => {
      expect(accessor.names()).toEqual(new Set(['Shared']))
    })

    it('returns a new set that cannot change later results', () => {
      const names = accessor.names()
      names.clear()
      names.add('Temporary')
      expect(accessor.names()).toEqual(new Set(['Shared']))
    })

    it('returns no names for an empty assembly', () => {
      const empty = new OptionalHoleAccessor(d.assembly({ id: 'assembly' }))
      expect(empty.names()).toEqual(new Set())
    })
  })

  it('works with all public methods detached', () => {
    const { byId, names } = accessor
    expect(() => {
      byId('first')
      names()
    }).not.toThrow()
  })

  it('does not mutate the assembly', () => {
    const assembly = d.assembly({
      id: 'assembly',
      holes: [d.hole({ id: 'first' }), d.hole({ id: 'second' })],
    })
    const before = structuredClone(assembly)
    const reader = new OptionalHoleAccessor(assembly)
    reader.byId('first')
    reader.names()
    expect(assembly).toEqual(before)
  })
})
