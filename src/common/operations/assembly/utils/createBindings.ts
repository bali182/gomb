import type {
  AddBindingsOperationResultSchema,
  AddBindingWithFieldsParamsSchema,
  BaseAssemblyOperationParamsSchema,
} from '../../../schemas/operations'
import { getAssemblyIds } from '../../../utils/idCollectorUtils'
import { getAddedBindingFields } from './getAddedBindingFields'

export const createBindings = (
  { assembly, readonlyFactory }: BaseAssemblyOperationParamsSchema,
  inputs: readonly AddBindingWithFieldsParamsSchema[],
): AddBindingsOperationResultSchema => {
  let updated = assembly
  const bindingIds: string[] = []
  const bindingFieldIds: string[] = []
  for (const input of inputs) {
    if (input.fields.length < 2) {
      return { assembly, bindingIds: [], bindingFieldIds: [] }
    }

    const binding = readonlyFactory.createBinding({ type: input.type, forbiddenIds: getAssemblyIds(updated) })
    const fields = getAddedBindingFields(updated, readonlyFactory, binding, input.fields)
    if (fields.length !== input.fields.length) {
      return { assembly, bindingIds: [], bindingFieldIds: [] }
    }

    updated = { ...updated, bindings: { ...updated.bindings, [binding.id]: { ...binding, fields } } }
    bindingIds.push(binding.id)
    bindingFieldIds.push(...fields.map((field) => field.id))
  }
  return { assembly: updated, bindingIds, bindingFieldIds }
}
