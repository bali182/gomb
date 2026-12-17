import type { AssemblyItemSchema, AssemblySchema } from '../../../../schemas/subProject'
import { accessors } from '../../../../utils/accessors'
import { treeNodeIdFactory } from '../../../../utils/factory/treeIdFactory'
import { isDefined } from '../../../../utils/isDefined'
import { narrowers } from '../../../../utils/narrowers'

export const getNextExpandedNodeIds = (
  selection: AssemblyItemSchema,
  assembly: AssemblySchema,
  expandedIds: string[],
): string[] => {
  if (narrowers.is.pocketOpening(selection)) {
    return expandedIds
  }
  if (narrowers.is.component(selection)) {
    return getNextExpandedNodeIdsForComponent(selection.id, assembly, expandedIds)
  }
  if (narrowers.is.stitchLine(selection)) {
    return getNextExpandedIdsForStitchLine(selection.id, assembly, expandedIds)
  }
  if (narrowers.is.hole(selection)) {
    return getNextExpandedIdsForHole(selection.id, assembly, expandedIds)
  }
  return expandedIds
}

const getNextExpandedNodeIdsForComponent = (
  componentId: string,
  assembly: AssemblySchema,
  expandedIds: string[],
): string[] => {
  return uniqueExpandedIds(expandedIds, getComponentRelatedIds(componentId, assembly, false))
}

const getNextExpandedIdsForStitchLine = (
  stitchLineId: string,
  assembly: AssemblySchema,
  expandedIds: string[],
): string[] => {
  const stitchLine = accessors.assembly(assembly).optional.stitchLine.byId(stitchLineId)
  if (!isDefined(stitchLine)) {
    return expandedIds
  }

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

const getNextExpandedIdsForHole = (holeId: string, assembly: AssemblySchema, expandedIds: string[]): string[] => {
  const hole = accessors.assembly(assembly).optional.hole.byId(holeId)

  if (!isDefined(hole)) {
    return expandedIds
  }

  return uniqueExpandedIds(expandedIds, getComponentRelatedIds(hole.componentId, assembly, true))
}

const getComponentRelatedIds = (componentId: string, assembly: AssemblySchema, includeComponent: boolean): string[] => {
  const ancestorNodeIds = accessors
    .assembly(assembly)
    .component.ancestorIds(componentId)
    .map(treeNodeIdFactory.components.component)
  return includeComponent ? [...ancestorNodeIds, treeNodeIdFactory.components.component(componentId)] : ancestorNodeIds
}

export const uniqueExpandedIds = (expandedIds: string[], newExpandedIds: string[]): string[] => {
  const nextExpandedIds = Array.from(new Set([...expandedIds, ...newExpandedIds]))
  return nextExpandedIds.length === expandedIds.length &&
    nextExpandedIds.every((id, index) => id === expandedIds[index])
    ? expandedIds
    : nextExpandedIds
}
