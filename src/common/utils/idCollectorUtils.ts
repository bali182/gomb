import type { ProjectSchema } from '../schemas/project'
import { AssemblySchema, SubProjectSchema } from '../schemas/subProject'
import type { DeepPartialSchema } from '../schemas/utils'
import { isDefined } from './isDefined'

export const getProjectIds = (project: DeepPartialSchema<ProjectSchema>, ids: Set<string> = new Set()): Set<string> => {
  addId(ids, project.id)
  for (const subProject of project.subProjects ?? []) {
    getSubProjectIds(subProject, ids)
  }
  return ids
}

export const getSubProjectIds = (
  subProject: DeepPartialSchema<SubProjectSchema>,
  ids: Set<string> = new Set(),
): Set<string> => {
  addId(ids, subProject.id)
  if (subProject.type === 'assembly') {
    getAssemblyIds(subProject, ids)
  }
  return ids
}

export const getAssemblyIds = (
  assembly: DeepPartialSchema<AssemblySchema>,
  ids: Set<string> = new Set(),
): Set<string> => {
  addId(ids, assembly.id)
  for (const binding of Object.values(assembly.bindings ?? {})) {
    addId(ids, binding?.id)
    for (const field of binding?.fields ?? []) {
      addId(ids, field.id)
    }
  }
  for (const component of Object.values(assembly.components ?? {})) {
    addId(ids, component?.id)
  }
  for (const hole of assembly.holes ?? []) {
    addId(ids, hole.id)
  }
  for (const stitchLine of assembly.stitchLines ?? []) {
    addId(ids, stitchLine.id)
  }
  for (const opening of Object.values(assembly.pocketOpenings ?? {})) {
    addId(ids, opening?.id)
  }

  for (const item of Object.values(assembly.pocketItems ?? {})) {
    addId(ids, item?.id)
  }

  return ids
}

const addId = (ids: Set<string>, id: string | undefined): void => {
  if (isDefined(id)) {
    ids.add(id)
  }
}
