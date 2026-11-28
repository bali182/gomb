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
import type { SubProjectSchema } from '../../schemas/subProject'
import { accessors } from '../../utils/accessors'
import { isDefined } from '../../utils/isDefined'
import { bindingFieldBlockers } from './bindingFieldBlockers'
import { getBindingFieldInputs } from './getBindingFieldInputs'

export const createBindingEditPlan = (
  subProject: SubProjectSchema,
  edits: BindingPropertyEditSchema[],
): BindingEditPlanSchema | undefined => {
  if (!areValidEdits(subProject, edits)) {
    return undefined
  }
  const effectiveEdits = getEffectiveEdits(subProject, edits)
  const removedFields = effectiveEdits.flatMap((edit) => edit.fields)
  let bindings = subProject.bindings

  for (const binding of accessors.subProject(subProject).binding.bindings()) {
    const fields = binding.fields.filter((member) => !removedFields.some((input) => isSameField(input, member)))
    if (fields.length === binding.fields.length) {
      continue
    }
    if (bindings === subProject.bindings) {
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
  return { ...plan, effects: edits.map((edit) => getPropertyEffect(subProject, plan, edit)) }
}

const isSameField = (first: BindingFieldInputSchema, second: BindingFieldInputSchema): boolean =>
  first.modelId === second.modelId && first.field === second.field

const areValidEdits = (subProject: SubProjectSchema, edits: BindingPropertyEditSchema[]): boolean => {
  const accessor = accessors.subProject(subProject)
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
  subProject: SubProjectSchema,
  edits: BindingPropertyEditSchema[],
): BindingPropertyEditSchema[] => {
  const accessor = accessors.subProject(subProject)
  return edits.filter((edit) => {
    const bindings = Array.from(
      new Set(edit.fields.flatMap((field) => accessor.binding.byField(field.modelId, field.field))),
    )
    switch (edit.action) {
      case 'unbind':
        return bindings.length > 0
      case 'bind': {
        const existing = bindings[0]
        return !(
          bindings.length === 1 &&
          isDefined(existing) &&
          existing.fields.length === edit.fields.length &&
          existing.fields.every((member) => edit.fields.some((input) => isSameField(member, input)))
        )
      }
    }
  })
}

const getPropertyEffect = (
  subProject: SubProjectSchema,
  plan: BindingEditPlanSchema,
  edit: BindingPropertyEditSchema,
): BindingPropertyEffectSchema => {
  const accessor = accessors.subProject(subProject)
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
