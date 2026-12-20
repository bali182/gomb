import type { BindingSchema } from './bindings'
import type { ComponentSchema } from './components'
import type { HoleSchema } from './hole'
import type { PocketItemSchema } from './pocketItem'
import type { PocketOpeningSchema } from './pocketOpening'
import type {
  BindingSelectionIdSchema,
  ComponentSelectionIdSchema,
  HoleSelectionIdSchema,
  PocketItemReferenceSelectionIdSchema,
  PocketItemSelectionIdSchema,
  PocketOpeningSelectionIdSchema,
  StitchLineSelectionIdSchema,
} from './selectionId'
import type { StitchLineSchema } from './stitching'

export type ComponentTreeRootNodeSchema = {
  kind: 'component-tree-root'
  id: string
  children: ComponentTreeNodeSchema[]
}

export type ComponentTreeItemNodeSchema = {
  kind: 'component'
  id: ComponentSelectionIdSchema
  component: ComponentSchema
  hasPocketInSubtree: boolean
  parentId: string | undefined
  nextSiblingId: string | undefined
  children: ComponentTreeNodeSchema[]
}

export type HoleTreeNodeSchema = {
  kind: 'hole'
  id: HoleSelectionIdSchema
  hole: HoleSchema
  children: ComponentTreeNodeSchema[]
}

export type StitchLineTreeNodeSchema = {
  kind: 'stitch-line'
  id: StitchLineSelectionIdSchema
  stitchLine: StitchLineSchema
  children: ComponentTreeNodeSchema[]
}

export type PocketItemReferenceTreeNodeSchema = {
  kind: 'pocket-item-reference'
  id: PocketItemReferenceSelectionIdSchema
  item: PocketItemSchema
  pocketId: string
  nextItemId: string | undefined
  children: ComponentTreeNodeSchema[]
}

export type ComponentTreeNodeSchema =
  | ComponentTreeRootNodeSchema
  | ComponentTreeItemNodeSchema
  | HoleTreeNodeSchema
  | StitchLineTreeNodeSchema
  | PocketItemReferenceTreeNodeSchema

export type PocketItemTreeRootNodeSchema = {
  kind: 'pocket-item-tree-root'
  id: string
  children: PocketItemTreeItemNodeSchema[]
}

export type PocketItemTreeItemNodeSchema = {
  kind: 'pocket-item'
  id: PocketItemSelectionIdSchema
  item: PocketItemSchema
}

export type PocketItemTreeNodeSchema = PocketItemTreeRootNodeSchema | PocketItemTreeItemNodeSchema

export type PocketOpeningTreeRootNodeSchema = {
  kind: 'pocket-opening-tree-root'
  id: string
  children: PocketOpeningTreeItemNodeSchema[]
}

export type PocketOpeningTreeItemNodeSchema = {
  kind: 'pocket-opening'
  id: PocketOpeningSelectionIdSchema
  opening: PocketOpeningSchema
}

export type PocketOpeningTreeNodeSchema = PocketOpeningTreeRootNodeSchema | PocketOpeningTreeItemNodeSchema

export type BindingTreeRootNodeSchema = {
  kind: 'binding-tree-root'
  id: string
  children: BindingTreeItemNodeSchema[]
}
export type BindingTreeItemNodeSchema = {
  kind: 'binding'
  id: BindingSelectionIdSchema
  binding: BindingSchema
}
export type BindingTreeNodeSchema = BindingTreeRootNodeSchema | BindingTreeItemNodeSchema

export type AssemblyTreeNodeSchema =
  | ComponentTreeNodeSchema
  | PocketItemTreeNodeSchema
  | PocketOpeningTreeNodeSchema
  | BindingTreeNodeSchema
