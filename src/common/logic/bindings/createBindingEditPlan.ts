import { bindingFieldCompatibility } from '../../data/bindingFieldCompatibility'
import type {
  BindingEditPlanSchema,
  BindingInputSchema,
  BindingPropertyEditSchema,
  BindingPropertyEffectSchema,
} from '../../schemas/bindingEditing'
import type {
  BindingCompatibilityGroupSchema,
  BindingFieldNameSchema,
  BindingFieldSchema,
} from '../../schemas/bindings'
import type { BindingFieldInputSchema } from '../../schemas/factory'
import type { AssemblySchema } from '../../schemas/subProject'
import { accessors } from '../../utils/accessors'
import { isDefined } from '../../utils/isDefined'
import { bindingFieldBlockers } from './bindingFieldBlockers'
import { getBindingFieldInputs } from './getBindingFieldInputs'
import { isBindingPropertyChangeEffective } from './isBindingPropertyChangeEffective'

export const createBindingEditPlan = (
  assembly: AssemblySchema,
  edits: BindingPropertyEditSchema[],
): BindingEditPlanSchema | undefined => {
  if (!areValidEdits(assembly, edits)) {
    return undefined
  }
  const effectiveEdits = getEffectiveEdits(assembly, edits)
  const removedFields = effectiveEdits.flatMap((edit) => edit.fields)
  let bindings = assembly.bindings

  for (const binding of accessors.assembly(assembly).binding.bindings()) {
    const fields = binding.fields.filter((member) => !removedFields.some((input) => isSameField(input, member)))
    if (fields.length === binding.fields.length) {
      continue
    }
    if (bindings === assembly.bindings) {
      bindings = { ...bindings }
    }
    if (fields.length < 2) {
      delete bindings[binding.id]
    } else {
      bindings[binding.id] = { ...binding, fields }
    }
  }

  const plan: BindingEditPlanSchema = {
    bindings,
    newBindings: effectiveEdits
      .filter((edit) => edit.action === 'bind')
      .map((edit): BindingInputSchema => ({ type: 'equal-binding', fields: edit.fields })),
    effects: [],
  }
  return { ...plan, effects: edits.map((edit) => getPropertyEffect(assembly, plan, edit)) }
}

const isSameField = (first: BindingFieldInputSchema, second: BindingFieldInputSchema): boolean =>
  first.modelId === second.modelId && first.field === second.field

const areValidEdits = (assembly: AssemblySchema, edits: BindingPropertyEditSchema[]): boolean => {
  const accessor = accessors.assembly(assembly)
  const propertyNames = new Set<BindingFieldNameSchema>()
  const scope = edits[0]?.fields.map((field) => field.modelId) ?? []

  for (const edit of edits) {
    if (propertyNames.has(edit.field) || edit.fields.length < 2 || edit.fields.length !== scope.length) {
      return false
    }
    propertyNames.add(edit.field)
    const modelIds = new Set<string>()
    let compatibilityGroup: BindingCompatibilityGroupSchema | undefined
    for (const input of edit.fields) {
      if (input.field !== edit.field || modelIds.has(input.modelId) || !scope.includes(input.modelId)) {
        return false
      }
      modelIds.add(input.modelId)
      const model = accessor.optional.binding.model(input)
      if (!isDefined(model)) {
        return false
      }
      const group = bindingFieldCompatibility[model.type][input.field]
      const available = getBindingFieldInputs(model).some(
        (candidate) => candidate.type === input.type && candidate.field === input.field,
      )
      if (
        !available ||
        !isDefined(group) ||
        isDefined(bindingFieldBlockers[model.type][input.field]?.(model)) ||
        (isDefined(compatibilityGroup) && compatibilityGroup !== group)
      ) {
        return false
      }
      compatibilityGroup = group
    }
  }
  return true
}

const getEffectiveEdits = (
  assembly: AssemblySchema,
  edits: BindingPropertyEditSchema[],
): BindingPropertyEditSchema[] => {
  const accessor = accessors.assembly(assembly)
  return edits.filter((edit) => {
    const bindings = Array.from(
      new Set(edit.fields.flatMap((field) => accessor.binding.byField(field.modelId, field.field))),
    )
    return isBindingPropertyChangeEffective(edit.fields, bindings, edit.action)
  })
}

const getPropertyEffect = (
  assembly: AssemblySchema,
  plan: BindingEditPlanSchema,
  edit: BindingPropertyEditSchema,
): BindingPropertyEffectSchema => {
  const accessor = accessors.assembly(assembly)
  const scope = new Set(edit.fields.map((field) => field.modelId))
  const disconnectedFields: BindingFieldSchema[] = []
  const finalGroups = [...Object.values(plan.bindings), ...plan.newBindings]

  for (const input of edit.fields) {
    for (const binding of accessor.binding.byField(input.modelId, input.field)) {
      for (const member of binding.fields) {
        if (
          (scope.has(member.modelId) && member.field === edit.field) ||
          disconnectedFields.some((field) => isSameField(field, member)) ||
          !isDefined(accessor.optional.binding.model(member))
        ) {
          continue
        }
        const remainsConnected = finalGroups.some(
          (group) =>
            group.fields.some((field) => isSameField(field, input)) &&
            group.fields.some((field) => isSameField(field, member)),
        )
        if (!remainsConnected) {
          disconnectedFields.push(member)
        }
      }
    }
  }

  return {
    field: edit.field,
    externalDisconnections: disconnectedFields.filter((field) => !scope.has(field.modelId)),
    internalDisconnections: disconnectedFields.filter((field) => scope.has(field.modelId)),
  }
}
