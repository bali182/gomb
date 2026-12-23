import type { AddBindingParamsSchema, BaseAssemblyOperationParamsSchema } from '../../schemas/operations'
import type { AssemblySchema } from '../../schemas/subProject'
import { getAssemblyIds } from '../../utils/idCollectorUtils'
import { getAddedBindingFields } from './utils/getAddedBindingFields'

export const addBinding = (
  { assembly, readonlyFactory }: BaseAssemblyOperationParamsSchema,
  { type, field }: AddBindingParamsSchema,
): AssemblySchema => {
  const binding = readonlyFactory.createBinding({ type, forbiddenIds: getAssemblyIds(assembly) })
  const fields = getAddedBindingFields(assembly, readonlyFactory, binding, [field])
  if (fields.length === 0) {
    return assembly
  }

  return {
    ...assembly,
    bindings: { ...assembly.bindings, [binding.id]: { ...binding, fields } },
  }
}
