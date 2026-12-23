import type {
  AddBindingsOperationResultSchema,
  AddBindingsParamsSchema,
  BaseAssemblyOperationParamsSchema,
} from '../../schemas/operations'
import { createBindings } from './utils/createBindings'

export const addBindings = (
  base: BaseAssemblyOperationParamsSchema,
  { bindings }: AddBindingsParamsSchema,
): AddBindingsOperationResultSchema => createBindings(base, bindings)
