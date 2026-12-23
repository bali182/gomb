import { bindingFieldCompatibility } from '../../../data/bindingFieldCompatibility'
import { bindingFieldBlockers } from '../../../logic/bindings/bindingFieldBlockers'
import type { BindingFieldSchema, BindingSchema } from '../../../schemas/bindings'
import type { BindingFieldInputSchema, ReadonlyModelObjectFactorySchema } from '../../../schemas/factory'
import type { AssemblySchema } from '../../../schemas/subProject'
import { accessors } from '../../../utils/accessors'
import { getAssemblyIds } from '../../../utils/idCollectorUtils'
import { isDefined } from '../../../utils/isDefined'

export const getAddedBindingFields = (
  assembly: AssemblySchema,
  readonlyFactory: ReadonlyModelObjectFactorySchema,
  binding: BindingSchema,
  inputs: readonly BindingFieldInputSchema[],
): BindingFieldSchema[] => {
  const accessor = accessors.assembly(assembly)
  const forbiddenIds = getAssemblyIds(assembly)
  forbiddenIds.add(binding.id)
  const fields: BindingFieldSchema[] = [...binding.fields]

  for (const input of inputs) {
    const field = readonlyFactory.createBindingField({ ...input, forbiddenIds })
    const model = accessor.optional.binding.model(field)
    if (!isDefined(model)) {
      continue
    }

    const group = bindingFieldCompatibility[model.type][field.field]
    const blocked = bindingFieldBlockers[model.type][field.field]?.(model)
    if (
      !isDefined(group) ||
      isDefined(blocked) ||
      accessor.binding.byField(field.modelId, field.field).length > 0 ||
      fields.some((member) => member.modelId === field.modelId && member.field === field.field)
    ) {
      continue
    }

    const compatible = fields.every((member) => {
      const memberModel = accessor.optional.binding.model(member)
      return isDefined(memberModel) && bindingFieldCompatibility[memberModel.type][member.field] === group
    })
    if (compatible) {
      fields.push(field)
      forbiddenIds.add(field.id)
    }
  }

  return fields
}
