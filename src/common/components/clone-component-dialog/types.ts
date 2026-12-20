import type { ComponentSchema } from '../../schemas/components'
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

export type CloneDialogRow = {
  id: string
  name: string
  components: ComponentSchema[]
  action: CloneActionSchema
  disabled: boolean
  disabledActions: CloneActionSchema[]
}

export type CloneSection = {
  key: CloneSectionKey
  title: string
  options: CloneOption[]
  rows: CloneDialogRow[]
  showPath: boolean
  headerValue: CloneActionSchema | null
  headerOptions: CloneHeaderOption[]
}
