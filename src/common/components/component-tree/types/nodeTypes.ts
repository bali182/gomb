import type { ComponentSchema } from '../../../schemas/components'
import type { HoleSchema } from '../../../schemas/hole'
import type { PocketItemSchema } from '../../../schemas/pocketItem'
import type { StitchLineSchema } from '../../../schemas/stitching'

export type ComponentTreeNode = {
  kind: 'component'
  id: string
  component: ComponentSchema
  hasPocketInSubtree: boolean
  parentId: string | undefined
  nextSiblingId: string | undefined
  children: ProjectTreeNode[]
}

export type HoleTreeNode = {
  kind: 'hole'
  id: string
  hole: HoleSchema
  children: StitchLineTreeNode[]
}

export type StitchLineTreeNode = {
  kind: 'stitch-line'
  id: string
  stitchLine: StitchLineSchema
  children: []
}

export type PocketItemTreeItemNode = {
  kind: 'pocket-item'
  id: string
  item: PocketItemSchema
}

export type PocketItemReferenceTreeNode = {
  kind: 'pocket-item-reference'
  id: string
  item: PocketItemSchema
  pocketId: string
  nextItemId: string | undefined
  children: []
}

export type ProjectTreeNode = ComponentTreeNode | HoleTreeNode | StitchLineTreeNode | PocketItemReferenceTreeNode
