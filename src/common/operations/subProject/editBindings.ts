import { createBindingEditPlan } from '../../logic/bindings/createBindingEditPlan'
import type {
  AddBindingWithFieldsParamsSchema,
  BaseSubProjectOperationParamsSchema,
  EditBindingsParamsSchema,
} from '../../schemas/operations'
import type { SubProjectSchema } from '../../schemas/subProject'
import { isDefined } from '../../utils/isDefined'
import { addBindings } from './addBindings'

export const editBindings = (
  base: BaseSubProjectOperationParamsSchema,
  { edits }: EditBindingsParamsSchema,
): SubProjectSchema => {
  const plan = createBindingEditPlan(base.subProject, edits)
  if (!isDefined(plan)) {
    return base.subProject
  }
  const prepared =
    plan.bindings === base.subProject.bindings ? base.subProject : { ...base.subProject, bindings: plan.bindings }
  if (plan.newBindings.length === 0) {
    return prepared
  }
  const bindings = plan.newBindings.map(
    (binding): AddBindingWithFieldsParamsSchema => ({
      type: binding.type,
      fields: binding.fields,
    }),
  )
  const result = addBindings({ ...base, subProject: prepared }, { bindings })
  return result === prepared ? base.subProject : result
}
