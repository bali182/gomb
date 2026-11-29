import type { BaseAssemblyOperationParamsSchema, DeleteHoleParamsSchema } from '../../schemas/operations'
import type { AssemblySchema } from '../../schemas/subProject'

export const deleteHole = (
  { assembly }: BaseAssemblyOperationParamsSchema,
  { id }: DeleteHoleParamsSchema,
): AssemblySchema => {
  return {
    ...assembly,
    holes: assembly.holes.filter((hole) => hole.id !== id),
  }
}
