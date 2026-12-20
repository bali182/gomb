import type { AssemblyAccessorSchema } from '../../../../schemas/accessors'
import type { SelectionIdSchema } from '../../../../schemas/selectionId'
import type { StitchLineSchema } from '../../../../schemas/stitching'
import { treeNodeIdFactory } from '../../../../utils/factory/treeIdFactory'
import { isDefined } from '../../../../utils/isDefined'
import { selection } from '../../../../utils/selection/selection'

export const getNextExpandedNodeIds = (
  selected: SelectionIdSchema,
  accessor: AssemblyAccessorSchema,
  expandedIds: string[],
): string[] => {
  if (selection.is.component(selected)) {
    const component = selection.resolve.component(accessor, selected)
    return isDefined(component)
      ? uniqueExpandedIds(expandedIds, getComponentRelatedIds(component.id, accessor, false))
      : expandedIds
  }
  if (selection.is.stitchLine(selected)) {
    const stitchLine = selection.resolve.stitchLine(accessor, selected)
    return isDefined(stitchLine) ? getNextExpandedIdsForStitchLine(stitchLine, accessor, expandedIds) : expandedIds
  }
  if (selection.is.hole(selected)) {
    const hole = selection.resolve.hole(accessor, selected)
    return isDefined(hole)
      ? uniqueExpandedIds(expandedIds, getComponentRelatedIds(hole.componentId, accessor, true))
      : expandedIds
  }
  if (selection.is.pocketItemReference(selected)) {
    const reference = selection.resolve.pocketItemReference(accessor, selected)
    return isDefined(reference)
      ? uniqueExpandedIds(expandedIds, getComponentRelatedIds(reference[0].id, accessor, true))
      : expandedIds
  }
  return expandedIds
}

const getNextExpandedIdsForStitchLine = (
  stitchLine: StitchLineSchema,
  accessor: AssemblyAccessorSchema,
  expandedIds: string[],
): string[] => {
  switch (stitchLine.targetType) {
    case 'component': {
      return uniqueExpandedIds(expandedIds, getComponentRelatedIds(stitchLine.targetId, accessor, true))
    }
    case 'hole': {
      const hole = accessor.optional.hole.byId(stitchLine.targetId)
      if (!isDefined(hole)) {
        return expandedIds
      }
      return uniqueExpandedIds(expandedIds, [
        ...getComponentRelatedIds(hole.componentId, accessor, true),
        treeNodeIdFactory.components.hole(hole.id),
      ])
    }
    default: {
      return expandedIds
    }
  }
}

const getComponentRelatedIds = (
  componentId: string,
  accessor: AssemblyAccessorSchema,
  includeComponent: boolean,
): string[] => {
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
