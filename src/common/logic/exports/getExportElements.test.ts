import { expect, it } from 'vitest'
import type { PatternSchema } from '../../schemas/subProject'
import { d } from '../../testData'
import { getComputedProject } from '../getComputedProject'
import { getExportElements } from './getExportElements'

it('exports only Assembly elements from a mixed project', () => {
  const assembly = d.assembly({ id: 'assembly', root: d.rootPanel({ id: 'root' }) })
  const pattern: PatternSchema = { id: 'pattern', type: 'pattern' }
  const project = d.project({ id: 'project', subProjects: [pattern, assembly] })
  const assemblyProject = { ...project, subProjects: [assembly] }
  expect(getExportElements(project, getComputedProject(project))).toEqual(
    getExportElements(assemblyProject, getComputedProject(assemblyProject)),
  )
})

it('returns no export elements for a project containing only Patterns', () => {
  const project = d.project({ id: 'project', subProjects: [{ id: 'pattern', type: 'pattern' }] })
  expect(getExportElements(project, getComputedProject(project))).toEqual([])
})
