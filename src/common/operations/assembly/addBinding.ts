import type { AddBindingParamsSchema, BaseAssemblyOperationParamsSchema } from '../../schemas/operations'
import type { AssemblySchema } from '../../schemas/subProject'
import { getAssemblyIds } from '../../utils/idCollectorUtils'

export const addBinding = (
  { assembly, readonlyFactory }: BaseAssemblyOperationParamsSchema,
  { type }: AddBindingParamsSchema,
): AssemblySchema => {
  const binding = readonlyFactory.createBinding({ type, forbiddenIds: getAssemblyIds(assembly) })
  return { ...assembly, bindings: { ...assembly.bindings, [binding.id]: binding } }
}
