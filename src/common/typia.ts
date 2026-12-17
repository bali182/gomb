// Since typia generates code (a lot), we extract the typia checks and reuse them.

import typia from 'typia'

import type { AssemblyTreeDragDataSchema } from './schemas/dragData'
import type { ComponentTreeDropDataSchema } from './schemas/dropData'
import type { ProjectReferenceSchema, ProjectSchema } from './schemas/project'
import type { GlobalSettingsSchema } from './schemas/settings'

export const isAssemblyTreeDragData = (input: unknown): input is AssemblyTreeDragDataSchema => {
  return typia.is<AssemblyTreeDragDataSchema>(input)
}

export const isComponentTreeDropData = (input: unknown): input is ComponentTreeDropDataSchema => {
  return typia.is<ComponentTreeDropDataSchema>(input)
}

export const assertAndPruneProjectSchema = typia.misc.createAssertPrune<ProjectSchema>()

export const assertProjectReferenceSchema = typia.createAssert<ProjectReferenceSchema>()

export const assertAndPruneGlobalSettingsSchema = typia.misc.createAssertPrune<GlobalSettingsSchema>()
