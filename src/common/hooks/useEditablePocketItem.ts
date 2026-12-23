import { useCallback, useMemo } from 'react'
import { LANGUAGE } from '../constants/language'
import { HOT_EDITOR_THROTTLE } from '../constants/throttle'
import type { EditableSchema } from '../schemas/editable'
import type { IssuesSchema } from '../schemas/issues'
import type { PocketItemSchema } from '../schemas/pocketItem'
import type { ComponentBasedValidationContextSchema } from '../schemas/validation'
import { optionalComparators } from '../utils/comparators'
import { validatePocketItemSchema } from '../validators/validatePocketItemSchema'
import { useAssembly } from './useAssembly'
import { useAssemblyOperations } from './useAssemblyOperations'
import { useComputedAssembly } from './useComputedAssembly'
import { useEditableModel } from './useEditableModel'
import { useProject } from './useProject'
import { useTranslation } from './useTranslation'

export type UseEditablePocketItemResult = {
  pocketItem: PocketItemSchema
  editablePocketItem: EditableSchema<PocketItemSchema>
  validationIssues: IssuesSchema<PocketItemSchema>
  setPocketItem: (value: EditableSchema<PocketItemSchema>) => void
}

export const useEditablePocketItem = (itemId: string): UseEditablePocketItemResult => {
  const { assembly, accessor } = useAssembly()
  const { computedAssembly } = useComputedAssembly()
  const { project } = useProject()
  const { t } = useTranslation()
  const { updatePocketItem } = useAssemblyOperations(assembly.id)
  const pocketItem = accessor.pocketItem.byId(itemId)
  const context = useMemo<ComponentBasedValidationContextSchema>(
    () => ({ project, assembly, computedAssembly, language: LANGUAGE, t: t.validation }),
    [project, assembly, computedAssembly, t.validation],
  )
  const commit = useCallback(
    (value: PocketItemSchema): void => {
      updatePocketItem({ pocketItem: value })
    },
    [updatePocketItem],
  )
  const { editableValue, validationIssues, setValue } = useEditableModel({
    value: pocketItem,
    context,
    commit,
    validate: validatePocketItemSchema,
    isEqual: optionalComparators.pocketItem,
    throttle: HOT_EDITOR_THROTTLE,
  })
  return { pocketItem, editablePocketItem: editableValue, validationIssues, setPocketItem: setValue }
}
