import { AssemblyAccessorSchema } from '../../../schemas/accessors'
import { ComponentSchema } from '../../../schemas/components'
import { HoleSchema } from '../../../schemas/hole'
import { StitchLineSchema } from '../../../schemas/stitching'
import { AssemblySchema } from '../../../schemas/subProject'
import { accessors } from '../../../utils/accessors'
import { isDefined } from '../../../utils/isDefined'
import { narrowers } from '../../../utils/narrowers'
import { ComponentTreeNode, HoleTreeNode, PocketItemReferenceTreeNode, StitchLineTreeNode } from '../types/nodeTypes'
import { getComponentNodeId, getHoleNodeId, getPocketItemReferenceNodeId, getStitchLineNodeId } from './treeNodeIds'

export const createTreeRootNode = (
  assembly: AssemblySchema,
  showStitchLines: boolean,
  showHoles: boolean,
  showPocketItems: boolean,
): ComponentTreeNode => {
  const accessor = accessors.assembly(assembly)
  const rootComponent = accessor.component.byId(assembly.root)
  const hasPockets = collectPocketParentIds(rootComponent.id, accessor)

  return {
    children: [
      createComponentTreeNode(
        assembly,
        rootComponent,
        showStitchLines,
        showHoles,
        showPocketItems,
        accessor,
        hasPockets,
      ),
    ],
    component: rootComponent,
    hasPocketInSubtree: hasPockets.has(rootComponent.id),
    id: 'component-tree-root',
    kind: 'component',
    nextSiblingId: undefined,
    parentId: undefined,
  }
}

const createComponentTreeNode = (
  assembly: AssemblySchema,
  component: ComponentSchema,
  showStitchLines: boolean,
  showHoles: boolean,
  showPocketItems: boolean,
  accessor: AssemblyAccessorSchema,
  hasPockets: ReadonlySet<string>,
): ComponentTreeNode => {
  const parent = accessor.optional.component.parent(component.id)
  const siblingIds = isDefined(parent) ? accessor.component.childIds(parent.id) : []
  const componentIndex = siblingIds.indexOf(component.id)
  const nextSiblingId = componentIndex < 0 ? undefined : siblingIds[componentIndex + 1]

  const childComponentNodes = accessor.component
    .children(component.id)
    .map((child) =>
      createComponentTreeNode(assembly, child, showStitchLines, showHoles, showPocketItems, accessor, hasPockets),
    )

  const holeNodes = showHoles
    ? assembly.holes
        .filter((hole) => hole.componentId === component.id)
        .map((hole) => createHoleTreeNode(assembly, hole, accessor))
    : []

  const stitchLineNodes = showStitchLines
    ? assembly.stitchLines
        .filter((stitchLine) => stitchLine.targetType === 'component' && stitchLine.targetId === component.id)
        .map((stitchLine) => createStitchLineTreeNode(assembly, stitchLine, accessor))
    : []

  const pocketItemNodes = (showPocketItems && narrowers.is.pocket(component) ? component.itemIds : []).flatMap(
    (itemId, index, itemIds: string[]): PocketItemReferenceTreeNode[] => {
      const item = accessor.optional.pocketItem.byId(itemId)
      if (!isDefined(item)) {
        return []
      }
      return [
        {
          kind: 'pocket-item-reference',
          id: getPocketItemReferenceNodeId(component.id, itemId),
          item,
          pocketId: component.id,
          nextItemId: itemIds[index + 1],
          children: [],
        },
      ]
    },
  )

  return {
    children: [...childComponentNodes, ...holeNodes, ...stitchLineNodes, ...pocketItemNodes],
    component,
    hasPocketInSubtree: hasPockets.has(component.id),
    id: getComponentNodeId(component.id),
    kind: 'component',
    nextSiblingId,
    parentId: parent?.id,
  }
}

const createHoleTreeNode = (
  assembly: AssemblySchema,
  hole: HoleSchema,
  accessor: AssemblyAccessorSchema,
): HoleTreeNode => {
  const stitchLineNodes = assembly.stitchLines
    .filter(
      (stitchLine) =>
        narrowers.is.componentBoundsStitchLine(stitchLine) &&
        stitchLine.targetType === 'hole' &&
        stitchLine.targetId === hole.id,
    )
    .map((stitchLine) => createStitchLineTreeNode(assembly, stitchLine, accessor))

  return {
    children: stitchLineNodes,
    hole,
    id: getHoleNodeId(hole.id),
    kind: 'hole',
  }
}

const createStitchLineTreeNode = (
  _assembly: AssemblySchema,
  stitchLine: StitchLineSchema,
  _accessor: AssemblyAccessorSchema,
): StitchLineTreeNode => {
  return {
    children: [],
    id: getStitchLineNodeId(stitchLine.id),
    kind: 'stitch-line',
    stitchLine,
  }
}

const collectPocketParentIds = (rootComponentId: string, accessor: AssemblyAccessorSchema): ReadonlySet<string> => {
  const pocketOpeningTargetIds = new Set<string>()
  const visitComponent = (componentId: string): boolean => {
    const component = accessor.component.byId(componentId)
    let hasPocketInSubtree = narrowers.is.pocket(component)
    for (const childId of accessor.component.childIds(componentId)) {
      if (visitComponent(childId)) {
        hasPocketInSubtree = true
      }
    }
    if (hasPocketInSubtree) {
      pocketOpeningTargetIds.add(componentId)
    }
    return hasPocketInSubtree
  }
  visitComponent(rootComponentId)
  return pocketOpeningTargetIds
}
