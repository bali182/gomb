import type {
  BaseAssemblyOperationParamsSchema,
  DeleteStitchLineOperationResultSchema,
  DeleteStitchLineParamsSchema,
} from '../../schemas/operations'

export const deleteStitchLine = (
  { assembly }: BaseAssemblyOperationParamsSchema,
  { id }: DeleteStitchLineParamsSchema,
): DeleteStitchLineOperationResultSchema => {
  const stitchLines = assembly.stitchLines.filter((stitchLine) => stitchLine.id !== id)
  return stitchLines.length === assembly.stitchLines.length
    ? { assembly, stitchLineId: undefined }
    : { assembly: { ...assembly, stitchLines }, stitchLineId: id }
}
