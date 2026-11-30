import { useCallback, useMemo } from 'react'

import { LANGUAGE } from '../constants/language'
import { HOT_EDITOR_THROTTLE } from '../constants/throttle'
import type { EditableSchema } from '../schemas/editable'
import type { HoleSchema } from '../schemas/hole'
import type { IssuesSchema } from '../schemas/issues'
import type { ComponentBasedValidationContextSchema } from '../schemas/validation'
import { optionalComparators } from '../utils/comparators'
import { validateHoleSchema } from '../validators/validateHoleSchema'
import { useAssembly } from './useAssembly'
import { useAssemblyOperations } from './useAssemblyOperations'
import { useComputedAssembly } from './useComputedAssembly'
import { useEditableModel } from './useEditableModel'
import { useProject } from './useProject'
import { useTranslation } from './useTranslation'

export type UseEditableHoleResult = {
  editableHole: EditableSchema<HoleSchema>
  hole: HoleSchema
  setHole: (hole: EditableSchema<HoleSchema>) => void
  validationIssues: IssuesSchema<HoleSchema>
}

export const useEditableHole = (holeId: string): UseEditableHoleResult => {
  const { project } = useProject()
  const { assembly, accessor } = useAssembly()
  const { computedAssembly } = useComputedAssembly()
  const hole = accessor.hole.byId(holeId)
  const { updateHole } = useAssemblyOperations(assembly.id)
  const { t } = useTranslation()
  const context = useMemo<ComponentBasedValidationContextSchema>(
    () => ({ computedAssembly, language: LANGUAGE, project, assembly, t: t.validation }),
    [computedAssembly, project, assembly, t.validation],
  )
  const commit = useCallback(
    (updatedHole: HoleSchema): void => {
      updateHole({ hole: updatedHole })
    },
    [updateHole],
  )
  const { editableValue, setValue, validationIssues } = useEditableModel({
    commit,
    context,
    isEqual: optionalComparators.hole,
    validate: validateHoleSchema,
    value: hole,
    throttle: HOT_EDITOR_THROTTLE,
  })

  return {
    editableHole: editableValue,
    hole,
    setHole: setValue,
    validationIssues,
  }
}
