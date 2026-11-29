import type { BaseAssemblyOperationParamsSchema, DeleteBindingFieldParamsSchema } from '../../schemas/operations'
import type { AssemblySchema } from '../../schemas/subProject'
import { accessors } from '../../utils/accessors'
import { isDefined } from '../../utils/isDefined'

export const deleteBindingField = (
  { assembly }: BaseAssemblyOperationParamsSchema,
  { bindingId, id }: DeleteBindingFieldParamsSchema,
): AssemblySchema => {
  const binding = accessors.assembly(assembly).optional.binding.byId(bindingId)
  if (!isDefined(binding) || !binding.fields.some((field) => field.id === id)) {
    return assembly
  }
  return {
    ...assembly,
    bindings: {
      ...assembly.bindings,
      [bindingId]: {
        ...binding,
        fields: binding.fields.filter((field) => field.id !== id),
      },
    },
  }
}
