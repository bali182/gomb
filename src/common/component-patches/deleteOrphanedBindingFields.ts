import { bindingFieldCompatibility } from '../data/bindingFieldCompatibility'
import type { BindingSchema } from '../schemas/bindings'
import type { AssemblySchema, ComputedAssemblySchema } from '../schemas/subProject'
import { accessors } from '../utils/accessors'
import { has } from '../utils/has'
import { isDefined } from '../utils/isDefined'

export const deleteOrphanedBindingFields = (
  assembly: AssemblySchema,
  _computedAssembly: ComputedAssemblySchema,
): AssemblySchema => {
  const accessor = accessors.assembly(assembly)
  const bindings: Record<string, BindingSchema> = {}
  let hasChanged = false

  for (const [id, binding] of Object.entries(assembly.bindings)) {
    const fields = binding.fields.filter((field) => {
      const model = accessor.optional.binding.model(field)
      return isDefined(model) && has(bindingFieldCompatibility[model.type], field.field)
    })
    if (fields.length !== binding.fields.length) {
      bindings[id] = { ...binding, fields }
      hasChanged = true
    } else {
      bindings[id] = binding
    }
  }

  return hasChanged ? { ...assembly, bindings } : assembly
}
