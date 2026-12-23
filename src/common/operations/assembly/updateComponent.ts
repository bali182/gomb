import type {
  BaseAssemblyOperationParamsSchema,
  UpdateComponentOperationResultSchema,
  UpdateComponentParamsSchema,
} from '../../schemas/operations'

export const updateComponent = (
  { assembly }: BaseAssemblyOperationParamsSchema,
  { component }: UpdateComponentParamsSchema,
): UpdateComponentOperationResultSchema => {
  return {
    assembly: {
      ...assembly,
      components: {
        ...assembly.components,
        [component.id]: component,
      },
    },
    componentId: component.id,
  }
}
