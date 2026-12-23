import type {
  AddBindingOperationResultSchema,
  AddBindingParamsSchema,
  BaseAssemblyOperationParamsSchema,
} from '../../schemas/operations'
import { getAssemblyIds } from '../../utils/idCollectorUtils'
import { isDefined } from '../../utils/isDefined'
import { getAddedBindingFields } from './utils/getAddedBindingFields'

export const addBinding = (
  { assembly, readonlyFactory }: BaseAssemblyOperationParamsSchema,
  { type, field }: AddBindingParamsSchema,
): AddBindingOperationResultSchema => {
  const binding = readonlyFactory.createBinding({ type, forbiddenIds: getAssemblyIds(assembly) })
  const fields = getAddedBindingFields(assembly, readonlyFactory, binding, [field])
  const [bindingField] = fields
  if (!isDefined(bindingField)) {
    return { assembly, bindingId: undefined, bindingFieldId: undefined }
  }

  return {
    assembly: { ...assembly, bindings: { ...assembly.bindings, [binding.id]: { ...binding, fields } } },
    bindingId: binding.id,
    bindingFieldId: bindingField.id,
  }
}
