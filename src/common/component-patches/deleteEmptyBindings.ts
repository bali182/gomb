import type { AssemblySchema } from '../schemas/subProject'

export const deleteEmptyBindings = (assembly: AssemblySchema): AssemblySchema => {
  const bindings = Object.entries(assembly.bindings)
  const remaining = bindings.filter(([, binding]) => binding.fields.length > 0)
  return remaining.length === bindings.length ? assembly : { ...assembly, bindings: Object.fromEntries(remaining) }
}
