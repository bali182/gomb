import type { AddBindingsParamsSchema, BaseAssemblyOperationParamsSchema } from '../../schemas/operations'
import type { AssemblySchema } from '../../schemas/subProject'
import { getAssemblyIds } from '../../utils/idCollectorUtils'
import { addBindingFields } from './addBindingFields'

export const addBindings = (
  base: BaseAssemblyOperationParamsSchema,
  { bindings }: AddBindingsParamsSchema,
): AssemblySchema => {
  let result = base.assembly
  for (const input of bindings) {
    if (input.fields.length < 2) {
      return base.assembly
    }
    const binding = base.readonlyFactory.createBinding({
      type: input.type,
      forbiddenIds: getAssemblyIds(result),
    })
    const extended: AssemblySchema = {
      ...result,
      bindings: { ...result.bindings, [binding.id]: binding },
    }
    const updated = addBindingFields({ ...base, assembly: extended }, { bindingId: binding.id, fields: input.fields })
    if (updated.bindings[binding.id].fields.length !== input.fields.length) {
      return base.assembly
    }
    result = updated
  }
  return result
}
