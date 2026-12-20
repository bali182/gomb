import type { AssemblySchema, ComputedAssemblySchema } from '../schemas/subProject'
import { addAutoStitchLineRadii } from './addAutoStitchLineRadii'
import { addComputedHoleSizes } from './addComputedHoleSizes'
import { addComputedSizes } from './addComputedSizes'
import { adjustStitchLines } from './adjustStitchLines'
import { deleteOrphanedBindingFields } from './deleteOrphanedBindingFields'
import { deleteOrphanedHoles } from './deleteOrphanedHoles'
import { deleteOrphanedStitchLines } from './deleteOrphanedStitchLines'
import { deleteTPocketChildren } from './deleteTPocketChildren'
import { deleteUnsupportedHoles } from './deleteUnsupportedHoles'
import { deleteUnsupportedStitchLines } from './deleteUnsupportedStitchLines'
import { normalizePocketItemReferences } from './normalizePocketItemReferences'
import { normalizeStitchLineComponents } from './normalizeStitchLineComponents'

type PatcherFunctionSchema = (assembly: AssemblySchema, computedAssembly: ComputedAssemblySchema) => AssemblySchema

const patchers: PatcherFunctionSchema[] = [
  normalizePocketItemReferences,
  deleteTPocketChildren,
  addComputedSizes,
  deleteUnsupportedHoles,
  deleteUnsupportedStitchLines,
  deleteOrphanedHoles,
  addComputedHoleSizes,
  deleteOrphanedStitchLines,
  normalizeStitchLineComponents,
  adjustStitchLines,
  addAutoStitchLineRadii,
  deleteOrphanedBindingFields,
]

export const getPatchedAssembly = (
  assembly: AssemblySchema,
  computedAssembly: ComputedAssemblySchema,
): AssemblySchema => {
  return patchers.reduce((assembly, patcher) => patcher(assembly, computedAssembly), assembly)
}
