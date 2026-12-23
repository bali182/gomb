import type {
  BaseAssemblyOperationParamsSchema,
  DeleteComponentOperationResultSchema,
  DeleteComponentParamsSchema,
} from '../../schemas/operations'
import { accessors } from '../../utils/accessors'
import { isDefined } from '../../utils/isDefined'
import { narrowers } from '../../utils/narrowers'
import { canDeleteComponent } from './utils/componentRules'

export const deleteComponent = (
  { assembly }: BaseAssemblyOperationParamsSchema,
  { id }: DeleteComponentParamsSchema,
): DeleteComponentOperationResultSchema => {
  const accessor = accessors.assembly(assembly)
  const component = accessor.optional.component.byId(id)

  if (!isDefined(component) || !canDeleteComponent(component, accessor)) {
    return { assembly, componentIds: [] }
  }

  const deletedIds = new Set(accessor.component.descendantIds(id, true))

  return {
    assembly: {
      ...assembly,
      components: Object.fromEntries(
        Object.entries(assembly.components)
          .filter(([id]) => !deletedIds.has(id))
          .map((tuple) => {
            const [id, component] = tuple
            if (narrowers.is.rootPanel(component) || !component.children.some((child) => deletedIds.has(child))) {
              return tuple
            }
            return [id, { ...component, children: component.children.filter((child) => !deletedIds.has(child)) }]
          }),
      ),
    },
    componentIds: [...deletedIds],
  }
}
