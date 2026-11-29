import type { BaseAssemblyOperationParamsSchema, UpdateComponentParamsSchema } from '../../schemas/operations'
import { AssemblySchema } from '../../schemas/subProject'

export const updateComponent = (
  { assembly }: BaseAssemblyOperationParamsSchema,
  { component }: UpdateComponentParamsSchema,
): AssemblySchema => {
  return {
    ...assembly,
    components: {
      ...assembly.components,
      [component.id]: component,
    },
  }
}
