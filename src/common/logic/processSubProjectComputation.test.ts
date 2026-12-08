import { describe, expect, it } from 'vitest'
import { defaultStitchingSettings } from '../defaultStates'
import { d } from '../testData'
import { processAssemblyComputation } from './processAssemblyComputation'
import { processSubProjectComputation } from './processSubProjectComputation'

const assembly = d.assembly({ id: 'assembly', root: d.rootPanel({ id: 'root' }) })

describe('subproject computation delegation', () => {
  it('delegates Assembly resolution', () => {
    const expected = processAssemblyComputation(assembly, defaultStitchingSettings)
    const result = processSubProjectComputation(assembly, defaultStitchingSettings)
    expect(result).toEqual({ subProject: expected.assembly, computedSubProject: expected.computedAssembly })
  })
})
