import { createBindingEditPlan } from '../../logic/bindings/createBindingEditPlan'
import type {
  AddBindingWithFieldsParamsSchema,
  BaseAssemblyOperationParamsSchema,
  EditBindingsParamsSchema,
} from '../../schemas/operations'
import type { AssemblySchema } from '../../schemas/subProject'
import { isDefined } from '../../utils/isDefined'
import { addBindings } from './addBindings'

export const editBindings = (
  base: BaseAssemblyOperationParamsSchema,
  { edits }: EditBindingsParamsSchema,
): AssemblySchema => {
  const plan = createBindingEditPlan(base.assembly, edits)
  if (!isDefined(plan)) {
    return base.assembly
  }
  const prepared =
    plan.bindings === base.assembly.bindings ? base.assembly : { ...base.assembly, bindings: plan.bindings }
  if (plan.newBindings.length === 0) {
    return prepared
  }
  const bindings = plan.newBindings.map(
    (binding): AddBindingWithFieldsParamsSchema => ({
      type: binding.type,
      fields: binding.fields,
    }),
  )
  const result = addBindings({ ...base, assembly: prepared }, { bindings })
  return result === prepared ? base.assembly : result
}
