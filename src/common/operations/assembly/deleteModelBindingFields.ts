import type {
  BaseAssemblyOperationParamsSchema,
  DeleteModelBindingFieldsOperationResultSchema,
  DeleteModelBindingFieldsParamsSchema,
} from '../../schemas/operations'
import { accessors } from '../../utils/accessors'

export const deleteModelBindingFields = (
  { assembly }: BaseAssemblyOperationParamsSchema,
  { modelId }: DeleteModelBindingFieldsParamsSchema,
): DeleteModelBindingFieldsOperationResultSchema => {
  const affectedBindings = accessors.assembly(assembly).binding.byModel(modelId)
  if (affectedBindings.length === 0) {
    return { assembly, updatedBindingIds: [], deletedBindingIds: [], deletedBindingFieldIds: [] }
  }

  const bindings = { ...assembly.bindings }
  const updatedBindingIds: string[] = []
  const deletedBindingIds: string[] = []
  const deletedBindingFieldIds: string[] = []
  for (const binding of affectedBindings) {
    const fields = binding.fields.filter((field) => {
      if (field.modelId === modelId) {
        deletedBindingFieldIds.push(field.id)
        return false
      }
      return true
    })
    if (fields.length === 0) {
      delete bindings[binding.id]
      deletedBindingIds.push(binding.id)
    } else {
      bindings[binding.id] = { ...binding, fields }
      updatedBindingIds.push(binding.id)
    }
  }

  return { assembly: { ...assembly, bindings }, updatedBindingIds, deletedBindingIds, deletedBindingFieldIds }
}
