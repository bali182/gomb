import type {
  BaseAssemblyOperationParamsSchema,
  DeleteHoleOperationResultSchema,
  DeleteHoleParamsSchema,
} from '../../schemas/operations'

export const deleteHole = (
  { assembly }: BaseAssemblyOperationParamsSchema,
  { id }: DeleteHoleParamsSchema,
): DeleteHoleOperationResultSchema => {
  const holes = assembly.holes.filter((hole) => hole.id !== id)
  return holes.length === assembly.holes.length
    ? { assembly, holeId: undefined }
    : { assembly: { ...assembly, holes }, holeId: id }
}
