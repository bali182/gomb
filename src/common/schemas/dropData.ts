export type ComponentTreeDropPositionSchema = 'after' | 'before' | 'inside'

export type ComponentReorderDropDataSchema = {
  kind: 'component-reorder'
  beforeComponentId: string | undefined
  targetParentId: string
}

export type ComponentAttachmentDropDataSchema = {
  kind: 'component-attachment'
  componentId: string
}

export type HoleStitchLineDropDataSchema = {
  kind: 'hole-stitch-line'
  holeId: string
}

export type PocketItemInsertionDropDataSchema = {
  kind: 'pocket-item-insertion'
  componentId: string
  beforeItemId?: string
}

export type ComponentTreeDropDataSchema =
  | ComponentReorderDropDataSchema
  | ComponentAttachmentDropDataSchema
  | HoleStitchLineDropDataSchema
  | PocketItemInsertionDropDataSchema
