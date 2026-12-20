import type { CloneActionSchema, CloneSectionKey } from '../../schemas/operations'
import type { CloneComponenActionTranslationSchema } from '../../schemas/translation'

export type CloneOption = {
  value: CloneActionSchema
  label: string
  translation: CloneComponenActionTranslationSchema
}

export type CloneHeaderOption = CloneOption & {
  disabled: boolean
  targetIds: string[]
}

export type CloneModelPath = {
  id: string
  path: string[]
}

export type CloneDialogRow = {
  id: string
  name: string
  modelPaths: CloneModelPath[]
  action: CloneActionSchema
  disabled: boolean
  disabledActions: CloneActionSchema[]
}

export type CloneSection = {
  key: CloneSectionKey
  title: string
  options: CloneOption[]
  rows: CloneDialogRow[]
  headerValue: CloneActionSchema | null
  headerOptions: CloneHeaderOption[]
}
