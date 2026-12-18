import type { SelectionIdSchema } from '../../../../schemas/selectionId'
import type { StitchLineSchema } from '../../../../schemas/stitching'
import type { AssemblySchema } from '../../../../schemas/subProject'
import { accessors } from '../../../../utils/accessors'
import { treeNodeIdFactory } from '../../../../utils/factory/treeIdFactory'
import { isDefined } from '../../../../utils/isDefined'
import { selection } from '../../../../utils/selection/selection'

export const getNextExpandedNodeIds = (
  selected: SelectionIdSchema,
  assembly: AssemblySchema,
  expandedIds: string[],
): string[] => {
  const accessor = accessors.assembly(assembly)
  if (selection.is.component(selected)) {
    const component = selection.resolve.component(accessor, selected)
    return isDefined(component)
      ? uniqueExpandedIds(expandedIds, getComponentRelatedIds(component.id, assembly, false))
      : expandedIds
  }
  if (selection.is.stitchLine(selected)) {
    const stitchLine = selection.resolve.stitchLine(accessor, selected)
    return isDefined(stitchLine) ? getNextExpandedIdsForStitchLine(stitchLine, assembly, expandedIds) : expandedIds
  }
  if (selection.is.hole(selected)) {
    const hole = selection.resolve.hole(accessor, selected)
    return isDefined(hole)
      ? uniqueExpandedIds(expandedIds, getComponentRelatedIds(hole.componentId, assembly, true))
      : expandedIds
  }
  if (selection.is.pocketItemReference(selected)) {
    const reference = selection.resolve.pocketItemReference(accessor, selected)
    return isDefined(reference)
      ? uniqueExpandedIds(expandedIds, getComponentRelatedIds(reference[0].id, assembly, true))
      : expandedIds
  }
  return expandedIds
}

const getNextExpandedIdsForStitchLine = (
  stitchLine: StitchLineSchema,
  assembly: AssemblySchema,
  expandedIds: string[],
): string[] => {
  switch (stitchLine.targetType) {
    case 'component': {
      return uniqueExpandedIds(expandedIds, getComponentRelatedIds(stitchLine.targetId, assembly, true))
    }
    case 'hole': {
      const hole = accessors.assembly(assembly).optional.hole.byId(stitchLine.targetId)
      if (!isDefined(hole)) {
        return expandedIds
      }
      return uniqueExpandedIds(expandedIds, [
        ...getComponentRelatedIds(hole.componentId, assembly, true),
        treeNodeIdFactory.components.hole(hole.id),
      ])
    }
    default: {
      return expandedIds
    }
  }
}

const getComponentRelatedIds = (componentId: string, assembly: AssemblySchema, includeComponent: boolean): string[] => {
  const accessor = accessors.assembly(assembly)
  const ancestorNodeIds = accessor.component.ancestors(componentId).map(treeNodeIdFactory.components.component)
  const component = includeComponent ? accessor.optional.component.byId(componentId) : undefined
  return isDefined(component)
    ? [...ancestorNodeIds, treeNodeIdFactory.components.component(component)]
    : ancestorNodeIds
}

export const uniqueExpandedIds = (expandedIds: string[], newExpandedIds: string[]): string[] => {
  const nextExpandedIds = Array.from(new Set([...expandedIds, ...newExpandedIds]))
  return nextExpandedIds.length === expandedIds.length &&
    nextExpandedIds.every((id, index) => id === expandedIds[index])
    ? expandedIds
    : nextExpandedIds
}
