import { describe, expect, it } from 'vitest'
import { d } from '../../testData'
import { OptionalPocketItemAccessor } from './OptionalPocketItemAccessor'
import { PocketItemAccessor } from './PocketItemAccessor'

describe('PocketItemAccessor', () => {
  const first = d.pocketItem({ id: 'first', name: 'Shared' })
  const second = d.pocketItem({ id: 'second', name: 'Shared' })
  const optional = new OptionalPocketItemAccessor(d.assembly({ id: 'assembly', pocketItems: [second, first] }))
  const accessor = new PocketItemAccessor(optional, { type: 'assembly', id: 'assembly' })

  describe('byId', () => {
    it('returns the matching pocket item', () => {
      expect(accessor.byId('first')).toBe(first)
    })

    it('throws for a missing pocket item', () => {
      expect(() => accessor.byId('missing')).toThrow()
    })
  })

  describe('pocketItems', () => {
    it('returns all pocket items in record order', () => {
      expect(accessor.pocketItems()).toEqual([second, first])
    })
  })

  describe('names', () => {
    it('returns the unique pocket-item names', () => {
      expect(accessor.names()).toEqual(new Set(['Shared']))
    })
  })

  it('works with all public methods detached', () => {
    const { byId, pocketItems, names } = accessor
    expect(() => {
      byId('first')
      pocketItems()
      names()
    }).not.toThrow()
  })
})
