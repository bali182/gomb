import type { ComponentSchema } from '../../../schemas/components'
import type { AssemblySchema } from '../../../schemas/subProject'
import { accessors } from '../../../utils/accessors'
import { isDefined } from '../../../utils/isDefined'
import { narrowers } from '../../../utils/narrowers'

export const getComponentNestingLevel = (componentId: string, assembly: AssemblySchema): number => {
  const rootComponent = accessors.assembly(assembly).optional.component.rootPanel()

  if (!isDefined(rootComponent)) {
    return 0
  }

  return findComponentNestingLevel(componentId, rootComponent, assembly) ?? 0
}

const findComponentNestingLevel = (
  componentId: string,
  component: ComponentSchema,
  assembly: AssemblySchema,
  currentNestingLevel = 0,
): number | undefined => {
  if (component.id === componentId) {
    return currentNestingLevel
  }

  const accessor = accessors.assembly(assembly)
  for (const child of accessor.optional.component.children(component.id)) {
    const childNestingLevel = findComponentNestingLevel(
      componentId,
      child,
      assembly,
      narrowers.is.pocketCluster(component) || narrowers.is.guide(component)
        ? currentNestingLevel
        : currentNestingLevel + 1,
    )

    if (isDefined(childNestingLevel)) {
      return childNestingLevel
    }
  }

  return undefined
}
