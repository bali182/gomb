import type { BaseAssemblyOperationParamsSchema, UpdateHoleParamsSchema } from '../../schemas/operations'
import { AssemblySchema } from '../../schemas/subProject'

export const updateHole = (
  { assembly }: BaseAssemblyOperationParamsSchema,
  { hole }: UpdateHoleParamsSchema,
): AssemblySchema => {
  return {
    ...assembly,
    holes: assembly.holes.map((candidate) => (candidate.id === hole.id ? hole : candidate)),
  }
}
