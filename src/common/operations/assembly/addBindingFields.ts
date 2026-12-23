import type {
  AddBindingFieldsOperationResultSchema,
  AddBindingFieldsParamsSchema,
  BaseAssemblyOperationParamsSchema,
} from '../../schemas/operations'
import { accessors } from '../../utils/accessors'
import { isDefined } from '../../utils/isDefined'
import { getAddedBindingFields } from './utils/getAddedBindingFields'

export const addBindingFields = (
  { assembly, readonlyFactory }: BaseAssemblyOperationParamsSchema,
  { bindingId, fields: inputs }: AddBindingFieldsParamsSchema,
): AddBindingFieldsOperationResultSchema => {
  const accessor = accessors.assembly(assembly)
  const binding = accessor.optional.binding.byId(bindingId)
  if (!isDefined(binding)) {
    return { assembly, bindingId: undefined, bindingFieldIds: [] }
  }
  const fields = getAddedBindingFields(assembly, readonlyFactory, binding, inputs)
  if (fields.length === binding.fields.length) {
    return { assembly, bindingId: undefined, bindingFieldIds: [] }
  }
  return {
    assembly: {
      ...assembly,
      bindings: { ...assembly.bindings, [bindingId]: { ...binding, fields } },
    },
    bindingId,
    bindingFieldIds: fields.slice(binding.fields.length).map((field) => field.id),
  }
}
