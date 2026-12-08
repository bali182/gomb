import { useMemo } from 'react'

import { LANGUAGE } from '../constants/language'
import type { EditableSchema } from '../schemas/editable'
import type { IssuesSchema } from '../schemas/issues'
import type { ProjectReferenceSchema, ProjectSchema } from '../schemas/project'
import type { ProjectBasedValidationContextSchema } from '../schemas/validation'
import { optionalComparators } from '../utils/comparators'
import { validateProjectSchema } from '../validators/validateProjectSchema'
import { useEditableModel } from './useEditableModel'
import { useProject } from './useProject'
import { useProjectOperations } from './useProjectOperations'
import { useTranslation } from './useTranslation'

export type UseEditableProjectResult = {
  editableProject: EditableSchema<ProjectSchema>
  project: ProjectSchema
  setProject: (project: EditableSchema<ProjectSchema>) => void
  validationIssues: IssuesSchema<ProjectSchema>
}

export const useEditableProject = (projects: readonly ProjectReferenceSchema[]): UseEditableProjectResult => {
  const { project } = useProject()
  const { updateProject } = useProjectOperations()
  const { t } = useTranslation()
  const context = useMemo<ProjectBasedValidationContextSchema>(
    () => ({ language: LANGUAGE, projects, t: t.validation }),
    [projects, t.validation],
  )
  const { editableValue, setValue, validationIssues } = useEditableModel({
    commit: updateProject,
    context,
    isEqual: optionalComparators.project,
    validate: validateProjectSchema,
    value: project,
  })

  return {
    editableProject: editableValue,
    project,
    setProject: setValue,
    validationIssues,
  }
}
