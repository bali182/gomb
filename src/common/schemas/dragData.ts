import type { StitchLineSchema } from './stitching'
import type {
  ComponentTreeItemNodeSchema,
  HoleTreeNodeSchema,
  PocketItemReferenceTreeNodeSchema,
  PocketItemTreeItemNodeSchema,
  PocketOpeningTreeItemNodeSchema,
  StitchLineTreeNodeSchema,
} from './treeNodes'

export type ComponentTreeItemDragDataSchema = {
  kind: 'component'
  componentId: string
  indexPath: number[]
  node: ComponentTreeItemNodeSchema
}

export type HoleTreeDragDataSchema = {
  kind: 'hole'
  holeId: string
  indexPath: number[]
  node: HoleTreeNodeSchema
}

export type StitchLineTreeDragDataSchema = {
  kind: 'stitch-line'
  indexPath: number[]
  node: StitchLineTreeNodeSchema
  stitchLineId: string
  stitchLineType: StitchLineSchema['type']
}

export type PocketItemReferenceTreeDragDataSchema = {
  kind: 'pocket-item-reference'
  indexPath: number[]
  node: PocketItemReferenceTreeNodeSchema
}

export type ComponentTreeDragDataSchema =
  | ComponentTreeItemDragDataSchema
  | HoleTreeDragDataSchema
  | StitchLineTreeDragDataSchema
  | PocketItemReferenceTreeDragDataSchema

export type PocketItemTreeDragDataSchema = {
  kind: 'pocket-item'
  indexPath: number[]
  node: PocketItemTreeItemNodeSchema
}

export type PocketOpeningTreeDragDataSchema = {
  kind: 'pocket-opening'
  openingId: string
  indexPath: number[]
  node: PocketOpeningTreeItemNodeSchema
}

export type AssemblyTreeDragDataSchema =
  | ComponentTreeDragDataSchema
  | PocketItemTreeDragDataSchema
  | PocketOpeningTreeDragDataSchema
