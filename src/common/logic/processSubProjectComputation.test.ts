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
  it('leaves Pattern input unchanged and returns only its dummy computed model', () => {
    const snapshot = structuredClone(pattern)
    const result = processSubProjectComputation(pattern, defaultStitchingSettings, assembly)
    expect(result.subProject).toBe(pattern)
    expect(pattern).toEqual(snapshot)
    expect(result.computedSubProject).toEqual({ id: pattern.id, type: 'computed-pattern' })
  })
  it('delegates Assembly resolution and handles a previous model of another subtype', () => {
    const expected = processAssemblyComputation(assembly, defaultStitchingSettings)
    const result = processSubProjectComputation(assembly, defaultStitchingSettings, pattern)
    expect(result).toEqual({ subProject: expected.assembly, computedSubProject: expected.computedAssembly })
  })
  it('computes mixed projects without dropping or reordering their subprojects', () => {
    const project = d.project({ id: 'project', subProjects: [pattern, assembly] })
    expect(getComputedProject(project).subProjects.map((item) => [item.id, item.type])).toEqual([
      [pattern.id, 'computed-pattern'],
      [assembly.id, 'computed-assembly'],
    ])
  })
})
