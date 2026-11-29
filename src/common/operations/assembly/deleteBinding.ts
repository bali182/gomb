import type { BaseAssemblyOperationParamsSchema, DeleteBindingParamsSchema } from '../../schemas/operations'
import type { AssemblySchema } from '../../schemas/subProject'
import { accessors } from '../../utils/accessors'
import { isDefined } from '../../utils/isDefined'

export const deleteBinding = (
  { assembly }: BaseAssemblyOperationParamsSchema,
  { id }: DeleteBindingParamsSchema,
): AssemblySchema => {
  if (!isDefined(accessors.assembly(assembly).optional.binding.byId(id))) {
    return assembly
  }
  const bindings = { ...assembly.bindings }
  delete bindings[id]
  return { ...assembly, bindings }
}
