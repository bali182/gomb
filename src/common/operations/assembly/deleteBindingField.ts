import type {
  BaseAssemblyOperationParamsSchema,
  DeleteBindingFieldOperationResultSchema,
  DeleteBindingFieldParamsSchema,
} from '../../schemas/operations'
import { accessors } from '../../utils/accessors'
import { isDefined } from '../../utils/isDefined'

export const deleteBindingField = (
  { assembly }: BaseAssemblyOperationParamsSchema,
  { bindingId, id }: DeleteBindingFieldParamsSchema,
): DeleteBindingFieldOperationResultSchema => {
  const binding = accessors.assembly(assembly).optional.binding.byId(bindingId)
  if (!isDefined(binding) || !binding.fields.some((field) => field.id === id)) {
    return { assembly, bindingId: undefined, bindingFieldId: undefined }
  }
  return {
    assembly: {
      ...assembly,
      bindings: {
        ...assembly.bindings,
        [bindingId]: {
          ...binding,
          fields: binding.fields.filter((field) => field.id !== id),
        },
      },
    },
    bindingId,
    bindingFieldId: id,
  }
}
