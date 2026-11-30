import { describe, expect, it } from 'vitest'
import { d } from '../../testData'
import { accessors } from './index'

describe('HoleAccessor', () => {
  it('shares indexed source objects between strict, optional and detached methods', () => {
    const hole = d.hole({ id: 'hole', componentId: 'root-front' })
    const assembly = d.assembly({ id: 'sub', root: d.rootPanel({ id: 'root' }), holes: [hole] })
    const snapshot = structuredClone(assembly)
    const accessor = accessors.assembly(assembly)
    const byId = accessor.hole.byId
    const optionalById = accessor.optional.hole.byId
    expect(byId('hole')).toBe(hole)
    expect(optionalById('hole')).toBe(hole)
    expect(optionalById('missing')).toBeUndefined()
    expect(() => byId('missing')).toThrow('Missing hole')
    expect(assembly).toEqual(snapshot)
  })
})

it('deduplicates hole names and handles empty collections', () => {
  const assembly = d.assembly({
    id: 'sub',
    root: d.rootPanel({ id: 'root' }),
    holes: [
      d.hole({ id: 'first', name: 'Slot', componentId: 'root-front' }),
      d.hole({ id: 'second', name: 'Slot', componentId: 'root-back' }),
    ],
  })
  const accessor = accessors.assembly(assembly)
  const names = accessor.hole.names
  const optionalNames = accessor.optional.hole.names
  expect(names()).toEqual(new Set(['Slot']))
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
  const empty = accessors.assembly({ ...assembly, holes: [] })
  expect(empty.hole.names()).toEqual(new Set([]))
  expect(empty.optional.hole.names()).toEqual(new Set([]))
})
