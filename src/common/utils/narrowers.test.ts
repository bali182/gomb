import { describe, expect, it } from 'vitest'
import { defaultStitchingSettings } from '../defaultStates'
import { getComputedAssembly } from '../logic/getComputedAssembly'
import { d } from '../testData'
import { narrowers } from './narrowers'

const assembly = d.assembly({ id: 'assembly', root: d.rootPanel({ id: 'root' }) })
const computedAssembly = getComputedAssembly(assembly, defaultStitchingSettings)

describe('subproject narrowers', () => {
  it('recognizes each model and preserves its identity when asserting', () => {
    expect(narrowers.is.assembly(assembly)).toBe(true)
    expect(narrowers.assert.assembly(assembly)).toBe(assembly)
  })
  it('recognizes and asserts computed models independently', () => {
    expect(narrowers.is.computedAssembly(computedAssembly)).toBe(true)
    expect(narrowers.assert.computedAssembly(computedAssembly)).toBe(computedAssembly)
  })
})

describe('binding value narrowers', () => {
  it.each(
    [
      undefined,
      '',
      'item',
      0,
      -0,
      NaN,
      Infinity,
      -Infinity,
      true,
      false,
      [],
      ['a', 'b'],
      [1],
      ['a', 1],
      [undefined],
      [['a']],
      new Array<string>(2),
    ].map((input) => ({ input })),
  )('accepts $input and preserves its identity', ({ input }) => {
    expect(narrowers.is.bindingValue(input)).toBe(true)
    expect(narrowers.assert.bindingValue(input)).toBe(input)
  })

  it.each([null, {}, { id: 'item' }, Symbol('item'), 1n, () => 'item'].map((input) => ({ input })))(
    'rejects $input',
    ({ input }) => {
      expect(narrowers.is.bindingValue(input)).toBe(false)
      expect(() => narrowers.assert.bindingValue(input)).toThrow('Expected a binding value.')
    },
  )
})
