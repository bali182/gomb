import { useCallback, useMemo } from 'react'
import { LANGUAGE } from '../constants/language'
import { HOT_EDITOR_THROTTLE } from '../constants/throttle'
import type { EditableSchema } from '../schemas/editable'
import type { IssuesSchema } from '../schemas/issues'
import type { PocketOpeningSchema } from '../schemas/pocketOpening'
import type { ComponentBasedValidationContextSchema } from '../schemas/validation'
import { optionalComparators } from '../utils/comparators'
import { validatePocketOpeningSchema } from '../validators/validatePocketOpeningSchema'
import { useAssembly } from './useAssembly'
import { useAssemblyOperations } from './useAssemblyOperations'
import { useComputedAssembly } from './useComputedAssembly'
import { useEditableModel } from './useEditableModel'
import { useProject } from './useProject'
import { useTranslation } from './useTranslation'

export type UseEditablePocketOpeningResult = {
  opening: PocketOpeningSchema
  editableOpening: EditableSchema<PocketOpeningSchema>
  validationIssues: IssuesSchema<PocketOpeningSchema>
  setOpening: (value: EditableSchema<PocketOpeningSchema>) => void
}

export const useEditablePocketOpening = (openingId: string): UseEditablePocketOpeningResult => {
  const { assembly, accessor } = useAssembly()
  const { computedAssembly } = useComputedAssembly()
  const { project } = useProject()
  const { t } = useTranslation()
  const { updatePocketOpening } = useAssemblyOperations(assembly.id)
  const opening = accessor.pocketOpening.byId(openingId)
  const context = useMemo<ComponentBasedValidationContextSchema>(
    () => ({ project, assembly, computedAssembly, language: LANGUAGE, t: t.validation }),
    [project, assembly, computedAssembly, t.validation],
  )
  const commit = useCallback(
    (value: PocketOpeningSchema): void => {
      updatePocketOpening({ opening: value })
    },
    [updatePocketOpening],
  )
  const { editableValue, validationIssues, setValue } = useEditableModel({
    value: opening,
    context,
    commit,
    validate: validatePocketOpeningSchema,
    isEqual: optionalComparators.pocketOpening,
    throttle: HOT_EDITOR_THROTTLE,
  })
  return { opening, editableOpening: editableValue, validationIssues, setOpening: setValue }
}
