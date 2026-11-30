import type { BaseAssemblyOperationParamsSchema, UpdateStitchLineParamsSchema } from '../../schemas/operations'
import { AssemblySchema } from '../../schemas/subProject'

export const updateStitchLine = (
  { assembly }: BaseAssemblyOperationParamsSchema,
  { stitchLine }: UpdateStitchLineParamsSchema,
): AssemblySchema => {
  return {
    ...assembly,
    stitchLines: assembly.stitchLines.map((s) => (s.id === stitchLine.id ? stitchLine : s)),
  }
}
