import { describe, expect, it } from 'vitest'
import { d } from '../../testData'
import { OptionalPocketOpeningAccessor } from './OptionalPocketOpeningAccessor'
import { PocketOpeningAccessor } from './PocketOpeningAccessor'

describe('PocketOpeningAccessor', () => {
  const first = d.straightPocketOpening({ id: 'first', name: 'Shared' })
  const second = d.straightPocketOpening({ id: 'second', name: 'Shared' })
  const optional = new OptionalPocketOpeningAccessor(
    d.assembly({
      id: 'assembly',
      pocketOpenings: [second, first],
      defaultPocketOpening: 'second',
    }),
  )
  const accessor = new PocketOpeningAccessor(optional, { type: 'assembly', id: 'assembly' })

  describe('byId', () => {
    it('returns the matching pocket opening', () => {
      expect(accessor.byId('first')).toBe(first)
    })

    it('throws for a missing pocket opening', () => {
      expect(() => accessor.byId('missing')).toThrow()
    })
  })

  describe('defaultOpening', () => {
    it('returns the default pocket opening', () => {
      expect(accessor.defaultOpening()).toBe(second)
    })

    it('throws when the default ID does not resolve', () => {
      const missing = new PocketOpeningAccessor(
        new OptionalPocketOpeningAccessor(
          d.assembly({
            id: 'assembly',
            pocketOpenings: [first],
            defaultPocketOpening: 'missing',
          }),
        ),
        { type: 'assembly', id: 'assembly' },
      )
      expect(() => missing.defaultOpening()).toThrow()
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
})
