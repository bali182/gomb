import type { BaseAssemblyOperationParamsSchema, DeleteStitchLineParamsSchema } from '../../schemas/operations'
import { AssemblySchema } from '../../schemas/subProject'

export const deleteStitchLine = (
  { assembly }: BaseAssemblyOperationParamsSchema,
  { id }: DeleteStitchLineParamsSchema,
): AssemblySchema => {
  return {
    ...assembly,
    stitchLines: assembly.stitchLines.filter((stitchLine) => stitchLine.id !== id),
  }
}
