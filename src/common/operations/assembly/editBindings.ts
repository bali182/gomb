import { createBindingEditPlan } from '../../logic/bindings/createBindingEditPlan'
import type {
  AddBindingWithFieldsParamsSchema,
  BaseAssemblyOperationParamsSchema,
  EditBindingsOperationResultSchema,
  EditBindingsParamsSchema,
} from '../../schemas/operations'
import { isDefined } from '../../utils/isDefined'
import { createBindings } from './utils/createBindings'

export const editBindings = (
  base: BaseAssemblyOperationParamsSchema,
  { edits }: EditBindingsParamsSchema,
): EditBindingsOperationResultSchema => {
  // TODO: Return IDs for created, updated and deleted bindings and binding fields.
  const plan = createBindingEditPlan(base.assembly, edits)
  if (!isDefined(plan)) {
    return { assembly: base.assembly }
  }
  const prepared =
    plan.bindings === base.assembly.bindings ? base.assembly : { ...base.assembly, bindings: plan.bindings }
  if (plan.newBindings.length === 0) {
    return { assembly: prepared }
  }
  const bindings = plan.newBindings.map(
    (binding): AddBindingWithFieldsParamsSchema => ({
      type: binding.type,
      fields: binding.fields,
    }),
  )
  const result = createBindings({ ...base, assembly: prepared }, bindings)
  return { assembly: result.assembly === prepared ? base.assembly : result.assembly }
}
