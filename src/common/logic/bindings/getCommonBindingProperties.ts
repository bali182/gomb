import { bindingFieldCompatibility } from '../../data/bindingFieldCompatibility'
import type { BindingPropertyBlockerSchema, CommonBindingPropertySchema } from '../../schemas/bindingEditing'
import type { BindingFieldInputSchema } from '../../schemas/factory'
import type { ModelObjectSchema } from '../../schemas/modelObject'
import type { SubProjectSchema } from '../../schemas/subProject'
import { accessors } from '../../utils/accessors'
import { isDefined } from '../../utils/isDefined'
import { bindingFieldBlockers } from './bindingFieldBlockers'
import { getBindingFieldInputs } from './getBindingFieldInputs'

export const getCommonBindingProperties = (
  subProject: SubProjectSchema,
  models: ModelObjectSchema[],
): CommonBindingPropertySchema[] => {
  const first = models[0]
  if (!isDefined(first)) {
    return []
  }
  const accessor = accessors.subProject(subProject)
  const available = models.map(getBindingFieldInputs)
  return getBindingFieldInputs(first).flatMap((field): CommonBindingPropertySchema[] => {
    const group = bindingFieldCompatibility[first.type][field.field]
    if (!isDefined(group)) {
      return []
    }
    const fields: BindingFieldInputSchema[] = []
    const blockers: BindingPropertyBlockerSchema[] = []
    for (const [index, model] of models.entries()) {
      const input = available[index].find((candidate) => candidate.field === field.field)
      if (!isDefined(input) || bindingFieldCompatibility[model.type][field.field] !== group) {
        return []
      }
      fields.push(input)
      const autoReason = bindingFieldBlockers[model.type][field.field]?.(model)
      if (isDefined(autoReason)) {
        blockers.push({ model, autoReason })
      }
    }
    const bindings = Array.from(
      new Set(fields.flatMap((input) => accessor.binding.byField(input.modelId, input.field))),
    )
    const allBoundTogether = bindings.some((binding) =>
      fields.every((input) =>
        binding.fields.some((member) => member.modelId === input.modelId && member.field === input.field),
      ),
    )
    const checked = allBoundTogether ? true : bindings.length === 0 ? false : 'indeterminate'
    return [{ field: field.field, fields, checked, bindings, blockers }]
  })
}
