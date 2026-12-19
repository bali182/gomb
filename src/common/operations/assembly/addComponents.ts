import { AddComponentsParamsSchema, BaseAssemblyOperationParamsSchema } from '../../schemas/operations'
import { AssemblySchema } from '../../schemas/subProject'
import { accessors } from '../../utils/accessors'
import { getAssemblyIds } from '../../utils/idCollectorUtils'
import { isDefined } from '../../utils/isDefined'
import { narrowers } from '../../utils/narrowers'
import { canAddChild } from './utils/componentRules'
import { getInsertionIndex } from './utils/getInsertionIndex'

export const addComponents = (
  { assembly, factory }: BaseAssemblyOperationParamsSchema,
  { createComponents, parentId, position }: AddComponentsParamsSchema,
): AssemblySchema => {
  const accessor = accessors.assembly(assembly)
  const parent = accessor.optional.component.byId(parentId)

  if (!isDefined(parent)) {
    throw new Error('Missing parent')
  }
  if (narrowers.is.rootPanel(parent)) {
    return assembly
  }

  const insertionIndex = getInsertionIndex(position, parent.children.length)
  if (!Number.isInteger(insertionIndex) || insertionIndex < 0 || insertionIndex > parent.children.length) {
    return assembly
  }

  const forbiddenIds = getAssemblyIds(assembly)
  const forbiddenNames = accessor.component.names()
  const components = createComponents({ factory, forbiddenIds, forbiddenNames })

  if (
    components.length === 0 ||
    components.some(
      (component) =>
        (narrowers.is.guide(component) || narrowers.is.guide(parent)) && !canAddChild(parent, component.type, accessor),
    )
  ) {
    return assembly
  }

  const ids = components.map((component) => component.id)
  const extension = Object.fromEntries(components.map((component) => [component.id, component]))
  return {
    ...assembly,
    components: {
      ...assembly.components,
      ...extension,
      [parent.id]: {
        ...parent,
        children: [...parent.children.slice(0, insertionIndex), ...ids, ...parent.children.slice(insertionIndex)],
      },
    },
  }
}
