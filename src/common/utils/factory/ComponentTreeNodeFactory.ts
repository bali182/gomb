import type { AssemblyAccessorSchema } from '../../schemas/accessors'
import type { PocketItemSchema } from '../../schemas/pocketItem'
import type { AssemblySchema } from '../../schemas/subProject'
import type { ComponentTreeConfigSchema, ComponentTreeNodeFactorySchema } from '../../schemas/treeNodeFactory'
import type {
  ComponentTreeItemNodeSchema,
  ComponentTreeRootNodeSchema,
  HoleTreeNodeSchema,
  PocketItemReferenceTreeNodeSchema,
  StitchLineTreeNodeSchema,
} from '../../schemas/treeNodes'
import { accessors } from '../accessors'
import { isDefined } from '../isDefined'
import { narrowers } from '../narrowers'
import { treeNodeIdFactory } from './treeIdFactory'

export class ComponentTreeNodeFactory implements ComponentTreeNodeFactorySchema {
  private readonly accessor: AssemblyAccessorSchema
  private readonly ids = treeNodeIdFactory.components

  constructor(
    private readonly assembly: AssemblySchema,
    private readonly config: ComponentTreeConfigSchema,
  ) {
    this.accessor = accessors.assembly(assembly)
  }

  public root(): ComponentTreeRootNodeSchema {
    return {
      kind: 'component-tree-root',
      id: this.ids.root(),
      children: [this.component(this.assembly.root)],
    }
  }

  public component(componentId: string): ComponentTreeItemNodeSchema {
    const component = this.accessor.component.byId(componentId)
    const parent = this.accessor.optional.component.parent(componentId)
    const siblingIds = isDefined(parent) ? this.accessor.component.childIds(parent.id) : []
    const componentIndex = siblingIds.indexOf(componentId)
    const nextSiblingId = componentIndex < 0 ? undefined : siblingIds[componentIndex + 1]

    const componentNodes = this.accessor.component.childIds(componentId).map((childId) => this.component(childId))
    const holeNodes = this.config.showHoles
      ? this.assembly.holes.filter((hole) => hole.componentId === componentId).map((hole) => this.hole(hole.id))
      : []
    const stitchLineNodes = this.config.showStitchLines
      ? this.assembly.stitchLines
          .filter((stitchLine) => stitchLine.targetType === 'component' && stitchLine.targetId === componentId)
          .map((stitchLine) => this.stitchLine(stitchLine.id))
      : []

    const isPocket = narrowers.is.pocket(component)
    const itemIds = this.config.showPocketItems && isPocket ? component.itemIds : []
    const pocketItemNodes = itemIds.flatMap((itemId, index): PocketItemReferenceTreeNodeSchema[] => {
      const item = this.accessor.optional.pocketItem.byId(itemId)
      if (!isDefined(item)) {
        return []
      }
      return [this.createPocketItemReference(componentId, item, itemIds[index + 1])]
    })

    return {
      kind: 'component',
      id: this.ids.component(component),
      component,
      parentId: parent?.id,
      nextSiblingId,
      hasPocketInSubtree: isPocket || componentNodes.some((node) => node.hasPocketInSubtree),
      children: [...componentNodes, ...holeNodes, ...stitchLineNodes, ...pocketItemNodes],
    }
  }

  public hole(holeId: string): HoleTreeNodeSchema {
    const hole = this.accessor.hole.byId(holeId)
    const children = this.assembly.stitchLines
      .filter(
        (stitchLine) =>
          narrowers.is.componentBoundsStitchLine(stitchLine) &&
          stitchLine.targetType === 'hole' &&
          stitchLine.targetId === holeId,
      )
      .map((stitchLine) => this.stitchLine(stitchLine.id))

    return {
      kind: 'hole',
      id: this.ids.hole(holeId),
      hole,
      children,
    }
  }

  public stitchLine(stitchLineId: string): StitchLineTreeNodeSchema {
    const stitchLine = this.accessor.stitchLine.byId(stitchLineId)
    return {
      kind: 'stitch-line',
      id: this.ids.stitchLine(stitchLine),
      stitchLine,
      children: [],
    }
  }

  public pocketItemReference(pocketId: string, itemId: string): PocketItemReferenceTreeNodeSchema {
    const pocket = this.accessor.component.pocket(pocketId)
    const index = pocket.itemIds.indexOf(itemId)
    if (index < 0) {
      throw new Error(`Pocket ${pocketId} does not reference item ${itemId}`)
    }
    const item = this.accessor.pocketItem.byId(itemId)
    return this.createPocketItemReference(pocketId, item, pocket.itemIds[index + 1])
  }

  private createPocketItemReference(
    pocketId: string,
    item: PocketItemSchema,
    nextItemId: string | undefined,
  ): PocketItemReferenceTreeNodeSchema {
    return {
      kind: 'pocket-item-reference',
      id: this.ids.pocketItemReference(pocketId, item.id),
      item,
      pocketId,
      nextItemId,
      children: [],
    }
  }
}
