import type {
  BaseAssemblyOperationParamsSchema,
  MoveComponentOperationResultSchema,
  MoveComponentParamsSchema,
} from '../../schemas/operations'
import { accessors } from '../../utils/accessors'
import { isDefined } from '../../utils/isDefined'
import { narrowers } from '../../utils/narrowers'
import { canMoveComponent } from './utils/componentRules'

export const moveComponent = (
  { assembly }: BaseAssemblyOperationParamsSchema,
  { beforeComponentId, id, targetParentId }: MoveComponentParamsSchema,
): MoveComponentOperationResultSchema => {
  const accessor = accessors.assembly(assembly)
  if (!canMoveComponent(accessor, { beforeComponentId, id, targetParentId })) {
    return { assembly, componentId: undefined }
  }
  const movedComponent = accessor.optional.component.byId(id)
  const targetParent = accessor.optional.component.byId(targetParentId)

  if (
    !isDefined(movedComponent) ||
    narrowers.is.rootPanel(movedComponent) ||
    !isDefined(targetParent) ||
    narrowers.is.rootPanel(targetParent)
  ) {
    return { assembly, componentId: undefined }
  }

  if (accessor.component.descendantIds(movedComponent.id, true).includes(targetParentId)) {
    return { assembly, componentId: undefined }
  }

  const sourceParent = accessor.optional.component.parent(id)

  if (!isDefined(sourceParent) || narrowers.is.rootPanel(sourceParent)) {
    return { assembly, componentId: undefined }
  }

  const sourceChildren = removeChild(sourceParent.children, id)
  const targetChildren = sourceParent.id === targetParent.id ? sourceChildren : targetParent.children
  const updatedTargetChildren = insertChildBefore(targetChildren, id, beforeComponentId)

  if (!isDefined(updatedTargetChildren)) {
    return { assembly, componentId: undefined }
  }

  if (sourceParent.id === targetParent.id && areEqualChildren(sourceParent.children, updatedTargetChildren)) {
    return { assembly, componentId: undefined }
  }

  return {
    assembly: {
      ...assembly,
      components: {
        ...assembly.components,
        [sourceParent.id]: {
          ...sourceParent,
          children: sourceChildren,
        },
        [targetParent.id]: {
          ...targetParent,
          children: updatedTargetChildren,
        },
      },
    },
    componentId: id,
  }
}

const removeChild = (children: string[], componentId: string): string[] => {
  return children.filter((childId) => childId !== componentId)
}

const insertChildBefore = (
  children: string[],
  componentId: string,
  beforeComponentId: string | undefined,
): string[] | undefined => {
  if (!isDefined(beforeComponentId)) {
    return [...children, componentId]
  }

  const index = children.indexOf(beforeComponentId)

  if (index < 0) {
    return undefined
  }

  return [...children.slice(0, index), componentId, ...children.slice(index)]
}

const areEqualChildren = (firstChildren: string[], secondChildren: string[]): boolean => {
  return (
    firstChildren.length === secondChildren.length &&
    firstChildren.every((childId, index) => childId === secondChildren[index])
  )
}
