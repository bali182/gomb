import { useCallback, useMemo } from 'react'

import { LANGUAGE } from '../constants/language'
import { HOT_EDITOR_THROTTLE } from '../constants/throttle'
import type { EditableSchema } from '../schemas/editable'
import type { IssuesSchema } from '../schemas/issues'
import type { StitchLineSchema } from '../schemas/stitching'
import type { ComponentBasedValidationContextSchema } from '../schemas/validation'
import { optionalComparators } from '../utils/comparators'
import { validateStitchLineSchema } from '../validators/validateStitchLineSchema'
import { useAssembly } from './useAssembly'
import { useAssemblyOperations } from './useAssemblyOperations'
import { useComputedAssembly } from './useComputedAssembly'
import { useEditableModel } from './useEditableModel'
import { useProject } from './useProject'
import { useTranslation } from './useTranslation'

export type UseEditableStitchLineResult = {
  editableStitchLine: EditableSchema<StitchLineSchema>
  setStitchLine: (stitchLine: EditableSchema<StitchLineSchema>) => void
  stitchLine: StitchLineSchema
  validationIssues: IssuesSchema<StitchLineSchema>
}

export const useEditableStitchLine = (stitchLineId: string): UseEditableStitchLineResult => {
  const { project } = useProject()
  const { assembly, accessor } = useAssembly()
  const { computedAssembly } = useComputedAssembly()
  const stitchLine = accessor.stitchLine.byId(stitchLineId)
  const { updateStitchLine } = useAssemblyOperations(assembly.id)
  const { t } = useTranslation()
  const context = useMemo<ComponentBasedValidationContextSchema>(
    () => ({ computedAssembly, language: LANGUAGE, project, assembly, t: t.validation }),
    [computedAssembly, project, assembly, t.validation],
  )

  const commit = useCallback(
    (updatedStitchLine: StitchLineSchema): void => {
      updateStitchLine({ stitchLine: updatedStitchLine })
    },
    [updateStitchLine],
  )

  const { editableValue, setValue, validationIssues } = useEditableModel({
    commit,
    context,
    isEqual: optionalComparators.stitchLine,
    validate: validateStitchLineSchema,
    value: stitchLine,
    throttle: HOT_EDITOR_THROTTLE,
  })
  return {
    editableStitchLine: editableValue,
    setStitchLine: setValue,
    stitchLine,
    validationIssues,
  }
}
