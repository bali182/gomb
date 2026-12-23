import type { AddBindingFieldsParamsSchema, BaseAssemblyOperationParamsSchema } from '../../schemas/operations'
import type { AssemblySchema } from '../../schemas/subProject'
import { accessors } from '../../utils/accessors'
import { isDefined } from '../../utils/isDefined'
import { getAddedBindingFields } from './utils/getAddedBindingFields'

export const addBindingFields = (
  { assembly, readonlyFactory }: BaseAssemblyOperationParamsSchema,
  { bindingId, fields: inputs }: AddBindingFieldsParamsSchema,
): AssemblySchema => {
  const accessor = accessors.assembly(assembly)
  const binding = accessor.optional.binding.byId(bindingId)
  if (!isDefined(binding)) {
    return assembly
  }
  const fields = getAddedBindingFields(assembly, readonlyFactory, binding, inputs)
  if (fields.length === binding.fields.length) {
    return assembly
  }
  return {
    ...assembly,
    bindings: {
      ...assembly.bindings,
      [bindingId]: { ...binding, fields },
    },
  }
}
