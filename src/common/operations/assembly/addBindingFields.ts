import { bindingFieldCompatibility } from '../../data/bindingFieldCompatibility'
import { bindingFieldBlockers } from '../../logic/bindings/bindingFieldBlockers'
import type { BindingFieldSchema } from '../../schemas/bindings'
import type { AddBindingFieldsParamsSchema, BaseAssemblyOperationParamsSchema } from '../../schemas/operations'
import type { AssemblySchema } from '../../schemas/subProject'
import { accessors } from '../../utils/accessors'
import { getAssemblyIds } from '../../utils/idCollectorUtils'
import { isDefined } from '../../utils/isDefined'

export const addBindingFields = (
  { assembly, readonlyFactory }: BaseAssemblyOperationParamsSchema,
  { bindingId, fields: inputs }: AddBindingFieldsParamsSchema,
): AssemblySchema => {
  const accessor = accessors.assembly(assembly)
  const binding = accessor.optional.binding.byId(bindingId)
  if (!isDefined(binding)) {
    return assembly
  }
  const forbiddenIds = getAssemblyIds(assembly)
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
