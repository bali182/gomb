import { describe, expect, it } from 'vitest'
import { defaultStitchingSettings } from '../defaultStates'
import type { PatternSchema } from '../schemas/subProject'
import { d } from '../testData'
import { getComputedProject } from './getComputedProject'
import { processAssemblyComputation } from './processAssemblyComputation'
import { processSubProjectComputation } from './processSubProjectComputation'

const pattern: PatternSchema = { id: 'pattern', type: 'pattern' }
const assembly = d.assembly({ id: 'assembly', root: d.rootPanel({ id: 'root' }) })

describe('subproject computation delegation', () => {
  it('leaves Pattern input unchanged and rejects a previous Assembly', () => {
    const snapshot = structuredClone(pattern)
    const result = processSubProjectComputation(pattern, defaultStitchingSettings, pattern)
    expect(result.subProject).toBe(pattern)
    expect(result.computedSubProject).toEqual({ id: pattern.id, type: 'computed-pattern' })
    expect(() => processSubProjectComputation(pattern, defaultStitchingSettings, assembly)).toThrow('changed type!')
    expect(pattern).toEqual(snapshot)
  })
  it('delegates Assembly resolution and rejects a previous Pattern', () => {
    const expected = processAssemblyComputation(assembly, defaultStitchingSettings)
    const result = processSubProjectComputation(assembly, defaultStitchingSettings)
    expect(result).toEqual({ subProject: expected.assembly, computedSubProject: expected.computedAssembly })
    expect(() => processSubProjectComputation(assembly, defaultStitchingSettings, pattern)).toThrow('changed type!')
  })
  it('computes mixed projects without dropping or reordering their subprojects', () => {
    const project = d.project({ id: 'project', subProjects: [pattern, assembly] })
    expect(getComputedProject(project).subProjects.map((item) => [item.id, item.type])).toEqual([
      [pattern.id, 'computed-pattern'],
      [assembly.id, 'computed-assembly'],
    ])
  })
})
