import type {
  BindingTreeItemNodeSchema,
  BindingTreeRootNodeSchema,
  ComponentTreeItemNodeSchema,
  ComponentTreeRootNodeSchema,
  HoleTreeNodeSchema,
  PocketItemReferenceTreeNodeSchema,
  PocketItemTreeItemNodeSchema,
  PocketItemTreeRootNodeSchema,
  PocketOpeningTreeItemNodeSchema,
  PocketOpeningTreeRootNodeSchema,
  StitchLineTreeNodeSchema,
} from './treeNodes'

export type ComponentTreeConfigSchema = {
  showHoles: boolean
  showStitchLines: boolean
  showPocketItems: boolean
}

export type ComponentTreeNodeFactorySchema = {
  root(): ComponentTreeRootNodeSchema
  component(componentId: string): ComponentTreeItemNodeSchema
  hole(holeId: string): HoleTreeNodeSchema
  stitchLine(stitchLineId: string): StitchLineTreeNodeSchema
  pocketItemReference(pocketId: string, itemId: string): PocketItemReferenceTreeNodeSchema
}

export type PocketItemTreeNodeFactorySchema = {
  root(): PocketItemTreeRootNodeSchema
  pocketItem(itemId: string): PocketItemTreeItemNodeSchema
}

export type PocketOpeningTreeNodeFactorySchema = {
  root(): PocketOpeningTreeRootNodeSchema
  pocketOpening(openingId: string): PocketOpeningTreeItemNodeSchema
}

export type BindingTreeNodeFactorySchema = {
  root(): BindingTreeRootNodeSchema
  binding(bindingId: string): BindingTreeItemNodeSchema
}
