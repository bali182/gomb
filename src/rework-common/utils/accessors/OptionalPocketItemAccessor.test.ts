import { describe, expect, it } from 'vitest'
import { d } from '../../testData'
import { OptionalPocketItemAccessor } from './OptionalPocketItemAccessor'

describe('OptionalPocketItemAccessor', () => {
  const first = d.pocketItem({ id: 'first', name: 'Shared' })
  const second = d.pocketItem({ id: 'second', name: 'Shared' })
  const accessor = new OptionalPocketItemAccessor(d.assembly({ id: 'assembly', pocketItems: [second, first] }))

  describe('byId', () => {
    it('returns the matching pocket item', () => {
      expect(accessor.byId('first')).toBe(first)
    })

    it('returns undefined for a missing pocket item', () => {
      expect(accessor.byId('missing')).toBeUndefined()
    })

    it('returns undefined for an inherited object key', () => {
      expect(accessor.byId('__proto__')).toBeUndefined()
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

  it('supports an empty collection', () => {
    const empty = new OptionalPocketItemAccessor(d.assembly({ id: 'assembly' }))
    expect(empty.pocketItems()).toEqual([])
    expect(empty.names()).toEqual(new Set())
  })

  it('does not mutate the assembly', () => {
    const assembly = d.assembly({
      id: 'assembly',
      pocketItems: [d.pocketItem({ id: 'item' })],
    })
    const before = structuredClone(assembly)
    const reader = new OptionalPocketItemAccessor(assembly)
    reader.byId('item')
    reader.pocketItems()
    reader.names()
    expect(assembly).toEqual(before)
  })
})
