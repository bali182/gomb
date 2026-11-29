import { describe, expect, it } from 'vitest'
import { d } from '../../testData'
import { accessors } from './index'

const fixture = () =>
  d.assembly({
    id: 'sub',
    root: d.rootPanel({ id: 'root' }),
    pocketOpenings: [{ id: 'unused', name: 'Unused', type: 'straight' }],
  })

describe('PocketOpeningAccessor', () => {
  it('resolves default and unassigned openings', () => {
    const assembly = fixture()
    const accessor = accessors.assembly(assembly)
    expect(accessor.pocketOpening.defaultOpening()).toBe(assembly.pocketOpenings[assembly.defaultPocketOpening])
    expect(accessor.pocketOpening.byId('unused')).toBe(assembly.pocketOpenings.unused)
  })
  it('handles missing IDs through the existing strict and optional conventions', () => {
    const accessor = accessors.assembly(fixture())
    expect(accessor.optional.pocketOpening.byId('missing')).toBeUndefined()
    expect(accessor.optional.pocketOpening.byId('toString')).toBeUndefined()
    expect(() => accessor.pocketOpening.byId('missing')).toThrow('Missing pocket opening')
  })
  it('follows the stored default reference', () => {
    const assembly = { ...fixture(), defaultPocketOpening: 'unused' }
    expect(accessors.assembly(assembly).pocketOpening.defaultOpening().id).toBe('unused')
    const missingDefault = { ...assembly, defaultPocketOpening: 'missing' }
    const accessor = accessors.assembly(missingDefault)
    expect(accessor.optional.pocketOpening.defaultOpening()).toBeUndefined()
    expect(() => accessor.pocketOpening.defaultOpening()).toThrow('Missing default pocket opening')
  })
})

it('returns default and unused opening names through strict and optional accessors', () => {
  const assembly = fixture()
  const accessor = accessors.assembly(assembly)
  const names = accessor.pocketOpening.names
  const optionalNames = accessor.optional.pocketOpening.names
  expect(names()).toEqual(new Set(['Straight 1', 'Unused']))
  expect(optionalNames()).toEqual(names())
  const snapshot = structuredClone(assembly)
  const expectedNames = names()
  for (const getNames of [names, optionalNames]) {
    const result = getNames()
    result.clear()
    result.add('Temporary name')
    expect(names()).toEqual(expectedNames)
    expect(optionalNames()).toEqual(expectedNames)
  }
  expect(assembly).toEqual(snapshot)
  const empty = accessors.assembly({ ...assembly, pocketOpenings: {} })
  expect(empty.pocketOpening.names()).toEqual(new Set([]))
  expect(empty.optional.pocketOpening.names()).toEqual(new Set([]))
})
