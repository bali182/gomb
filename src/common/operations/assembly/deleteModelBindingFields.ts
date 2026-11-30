import type { BaseAssemblyOperationParamsSchema, DeleteModelBindingFieldsParamsSchema } from '../../schemas/operations'
import type { AssemblySchema } from '../../schemas/subProject'
import { accessors } from '../../utils/accessors'

export const deleteModelBindingFields = (
  { assembly }: BaseAssemblyOperationParamsSchema,
  { modelId }: DeleteModelBindingFieldsParamsSchema,
): AssemblySchema => {
  const affectedBindings = accessors.assembly(assembly).binding.byModel(modelId)
  if (affectedBindings.length === 0) {
    return assembly
  }

  const bindings = { ...assembly.bindings }
  for (const binding of affectedBindings) {
    const fields = binding.fields.filter((field) => field.modelId !== modelId)
    if (fields.length === 0) {
      delete bindings[binding.id]
    } else {
      bindings[binding.id] = { ...binding, fields }
    }
  }

  return { ...assembly, bindings }
}
