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
