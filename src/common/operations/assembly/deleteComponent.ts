import type { BaseAssemblyOperationParamsSchema, DeleteComponentParamsSchema } from '../../schemas/operations'
import { AssemblySchema } from '../../schemas/subProject'
import { accessors } from '../../utils/accessors'
import { isDefined } from '../../utils/isDefined'
import { narrowers } from '../../utils/narrowers'
import { canDeleteComponent } from './utils/componentRules'

export const deleteComponent = (
  { assembly }: BaseAssemblyOperationParamsSchema,
  { id }: DeleteComponentParamsSchema,
): AssemblySchema => {
  const accessor = accessors.assembly(assembly)
  const component = accessor.optional.component.byId(id)

  if (!isDefined(component) || !canDeleteComponent(component, assembly)) {
    return assembly
  }

  const deletedIds = new Set(accessor.component.descendantIds(id, true))

  return {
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
  }
}
