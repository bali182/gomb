import { describe, expect, it } from 'vitest'
import { defaultStitchingSettings } from '../defaultStates'
import { getComputedAssembly } from '../logic/getComputedAssembly'
import type { ComputedPatternSchema, PatternSchema } from '../schemas/subProject'
import { d } from '../testData'
import { narrowers } from './narrowers'

const assembly = d.assembly({ id: 'assembly', root: d.rootPanel({ id: 'root' }) })
const pattern: PatternSchema = { id: 'pattern', type: 'pattern' }
const computedAssembly = getComputedAssembly(assembly, defaultStitchingSettings)
const computedPattern: ComputedPatternSchema = { id: pattern.id, type: 'computed-pattern' }

describe('subproject narrowers', () => {
  it('recognizes each model and preserves its identity when asserting', () => {
    expect(narrowers.is.assembly(assembly)).toBe(true)
    expect(narrowers.is.assembly(pattern)).toBe(false)
    expect(narrowers.is.pattern(pattern)).toBe(true)
    expect(narrowers.is.pattern(assembly)).toBe(false)
    expect(narrowers.assert.assembly(assembly)).toBe(assembly)
    expect(narrowers.assert.pattern(pattern)).toBe(pattern)
    expect(() => narrowers.assert.assembly(pattern)).toThrow("Expected type='assembly'")
    expect(() => narrowers.assert.pattern(assembly)).toThrow("Expected type='pattern'")
  })
  it('recognizes and asserts computed models independently', () => {
    expect(narrowers.is.computedAssembly(computedAssembly)).toBe(true)
    expect(narrowers.is.computedAssembly(computedPattern)).toBe(false)
    expect(narrowers.is.computedPattern(computedPattern)).toBe(true)
    expect(narrowers.is.computedPattern(computedAssembly)).toBe(false)
    expect(narrowers.assert.computedAssembly(computedAssembly)).toBe(computedAssembly)
    expect(narrowers.assert.computedPattern(computedPattern)).toBe(computedPattern)
    expect(() => narrowers.assert.computedAssembly(computedPattern)).toThrow()
    expect(() => narrowers.assert.computedPattern(computedAssembly)).toThrow()
  })
})
