import { getBindingFieldInputs } from '../../logic/bindings/getBindingFieldInputs'
import { STRETCH_FIELD_ORDER, getStretchBindingState } from '../../logic/bindings/stretchBindingUtils'
import type { BindingFieldSchema } from '../../schemas/bindings'
import type {
  BaseAssemblyOperationParamsSchema,
  SetStretchBindingOperationResultSchema,
  SetStretchBindingParamsSchema,
} from '../../schemas/operations'
import { accessors } from '../../utils/accessors'
import { getAssemblyIds } from '../../utils/idCollectorUtils'
import { isDefined } from '../../utils/isDefined'

export const setStretchBinding = (
  { assembly, readonlyFactory }: BaseAssemblyOperationParamsSchema,
  { modelId, fields: selectedFields }: SetStretchBindingParamsSchema,
): SetStretchBindingOperationResultSchema => {
  const unchanged: SetStretchBindingOperationResultSchema = {
    assembly,
    createdBindingId: undefined,
    updatedBindingId: undefined,
    deletedBindingId: undefined,
    addedBindingFieldIds: [],
    removedBindingFieldIds: [],
  }
  const state = getStretchBindingState(assembly, modelId)
  if (
    !isDefined(state) ||
    state.hasMultipleBindings ||
    selectedFields.some((field) => state.disabledFields.includes(field))
  ) {
    return unchanged
  }
  const selected = STRETCH_FIELD_ORDER.filter((field) => selectedFields.includes(field))
  const existing = state.binding
  if (selected.length < 2) {
    if (!isDefined(existing)) {
      return unchanged
    }
    const bindings = { ...assembly.bindings }
    delete bindings[existing.id]
    return {
      ...unchanged,
      assembly: { ...assembly, bindings },
      deletedBindingId: existing.id,
      removedBindingFieldIds: existing.fields.map((field) => field.id),
    }
  }
  if (
    isDefined(existing) &&
    existing.fields.length === selected.length &&
    existing.fields.every((field, index) => field.field === selected[index])
  ) {
    return unchanged
  }

  const accessor = accessors.assembly(assembly)
  const model = accessor.optional.component.byId(modelId) ?? accessor.optional.hole.byId(modelId)
  if (!isDefined(model)) {
    return unchanged
  }
  const inputs = getBindingFieldInputs(model)
  const forbiddenIds = getAssemblyIds(assembly)
  const binding = existing ?? readonlyFactory.createBinding({ type: 'equal-binding', forbiddenIds })
  forbiddenIds.add(binding.id)
  const fields: BindingFieldSchema[] = []
  const addedBindingFieldIds: string[] = []
  for (const field of selected) {
    const member = existing?.fields.find((member) => member.field === field)
    if (isDefined(member)) {
      fields.push(member)
      continue
    }
    const input = inputs.find((input) => input.field === field)
    if (!isDefined(input)) {
      return unchanged
    }
    const added = readonlyFactory.createBindingField({ ...input, forbiddenIds })
    forbiddenIds.add(added.id)
    fields.push(added)
    addedBindingFieldIds.push(added.id)
  }
  return {
    assembly: { ...assembly, bindings: { ...assembly.bindings, [binding.id]: { ...binding, fields } } },
    createdBindingId: isDefined(existing) ? undefined : binding.id,
    updatedBindingId: existing?.id,
    deletedBindingId: undefined,
    addedBindingFieldIds,
    removedBindingFieldIds:
      existing?.fields.filter((member) => !fields.some((field) => field.id === member.id)).map((member) => member.id) ??
      [],
  }
}
