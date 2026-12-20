import { describe, expect, it } from 'vitest'
import type { PocketItemSchema } from '../../schemas/pocketItem'
import { d } from '../../testData'
import { accessors } from './index'

const item: PocketItemSchema = {
  type: 'pocket-item',
  id: 'item',
  name: 'Custom',
  width: 20,
  height: 10,
  topLeftRadius: 0,
  topRightRadius: 1,
  bottomLeftRadius: 2,
  bottomRightRadius: 3,
}

describe('PocketItemAccessor', () => {
  it('exposes stored objects and names through strict and optional accessors', () => {
    const source = d.assembly({ id: 'assembly', root: d.rootPanel({ id: 'root' }), pocketItems: [item] })
    const snapshot = structuredClone(source)
    const accessor = accessors.assembly(source)
    expect(accessor.pocketItem.byId('item')).toBe(item)
    expect(accessor.optional.pocketItem.byId('item')).toBe(item)
    expect(accessor.pocketItem.pocketItems()).toEqual([item])
    expect(accessor.optional.pocketItem.names()).toEqual(new Set(['Custom']))
    expect(accessor.pocketItem.names()).toEqual(new Set(['Custom']))
    expect(accessor.optional.pocketItem.byId('missing')).toBeUndefined()
    expect(accessor.optional.pocketItem.byId('__proto__')).toBeUndefined()
    expect(() => accessor.pocketItem.byId('missing')).toThrow('Missing pocket item from assembly assembly')
    expect(source).toEqual(snapshot)
  })
  it('supports an empty collection', () => {
    const accessor = accessors.assembly(d.assembly({ id: 'assembly', root: d.rootPanel({ id: 'root' }) }))
    expect(accessor.pocketItem.pocketItems()).toEqual([])
    expect(accessor.pocketItem.names()).toEqual(new Set())
  })
})
