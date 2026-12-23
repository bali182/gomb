import type {
  BaseAssemblyOperationParamsSchema,
  DeleteBindingOperationResultSchema,
  DeleteBindingParamsSchema,
} from '../../schemas/operations'
import { accessors } from '../../utils/accessors'
import { isDefined } from '../../utils/isDefined'

export const deleteBinding = (
  { assembly }: BaseAssemblyOperationParamsSchema,
  { id }: DeleteBindingParamsSchema,
): DeleteBindingOperationResultSchema => {
  const binding = accessors.assembly(assembly).optional.binding.byId(id)
  if (!isDefined(binding)) {
    return { assembly, bindingId: undefined, bindingFieldIds: [] }
  }
  const bindings = { ...assembly.bindings }
  delete bindings[id]
  return {
    assembly: { ...assembly, bindings },
    bindingId: id,
    bindingFieldIds: binding.fields.map((field) => field.id),
  }
}
