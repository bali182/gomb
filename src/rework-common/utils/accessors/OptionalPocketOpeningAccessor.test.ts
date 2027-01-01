import { describe, expect, it } from 'vitest'
import { d } from '../../testData'
import { OptionalPocketOpeningAccessor } from './OptionalPocketOpeningAccessor'

describe('OptionalPocketOpeningAccessor', () => {
  const first = d.straightPocketOpening({ id: 'first', name: 'Shared' })
  const second = d.straightPocketOpening({ id: 'second', name: 'Shared' })
  const accessor = new OptionalPocketOpeningAccessor(
    d.assembly({
      id: 'assembly',
      pocketOpenings: [second, first],
      defaultPocketOpening: 'second',
    }),
  )

  describe('byId', () => {
    it('returns the matching pocket opening', () => {
      expect(accessor.byId('first')).toBe(first)
    })

    it('returns undefined for a missing pocket opening', () => {
      expect(accessor.byId('missing')).toBeUndefined()
    })

    it('returns undefined for an inherited object key', () => {
      expect(accessor.byId('toString')).toBeUndefined()
    })
  })

  describe('defaultOpening', () => {
    it('returns the default pocket opening', () => {
      expect(accessor.defaultOpening()).toBe(second)
    })

    it('returns undefined when the default ID does not resolve', () => {
      const missing = new OptionalPocketOpeningAccessor(
        d.assembly({
          id: 'assembly',
          pocketOpenings: [first],
          defaultPocketOpening: 'missing',
        }),
      )
      expect(missing.defaultOpening()).toBeUndefined()
    })
  })

  describe('pocketOpenings', () => {
    it('returns all pocket openings in record order', () => {
      expect(accessor.pocketOpenings()).toEqual([second, first])
    })
  })

  describe('names', () => {
    it('returns the unique pocket-opening names', () => {
      expect(accessor.names()).toEqual(new Set(['Shared']))
    })

    it('returns a new set that cannot change later results', () => {
      const names = accessor.names()
      names.clear()
      names.add('Temporary')
      expect(accessor.names()).toEqual(new Set(['Shared']))
    })

    it('returns no names for an empty assembly', () => {
      const empty = new OptionalPocketOpeningAccessor(d.assembly({ id: 'assembly' }))
      expect(empty.names()).toEqual(new Set())
    })
  })

  it('works with all public methods detached', () => {
    const { byId, defaultOpening, pocketOpenings, names } = accessor
    expect(() => {
      byId('first')
      defaultOpening()
      pocketOpenings()
      names()
    }).not.toThrow()
  })

  it('does not mutate the assembly', () => {
    const assembly = d.assembly({
      id: 'assembly',
      pocketOpenings: [d.straightPocketOpening({ id: 'first' }), d.recessedPocketOpening({ id: 'second' })],
      defaultPocketOpening: 'first',
    })
    const before = structuredClone(assembly)
    const reader = new OptionalPocketOpeningAccessor(assembly)
    reader.byId('first')
    reader.defaultOpening()
    reader.pocketOpenings()
    reader.names()
    expect(assembly).toEqual(before)
  })
})
