import { useCallback, useMemo } from 'react'

import { LANGUAGE } from '../constants/language'
import { HOT_EDITOR_THROTTLE } from '../constants/throttle'
import type { ComponentSchema } from '../schemas/components'
import type { EditableSchema } from '../schemas/editable'
import type { IssuesSchema } from '../schemas/issues'
import type { ComponentBasedValidationContextSchema } from '../schemas/validation'
import { optionalComparators } from '../utils/comparators'
import { validateComponentSchema } from '../validators/validateComponentSchema'
import { useAssembly } from './useAssembly'
import { useAssemblyOperations } from './useAssemblyOperations'
import { useComputedAssembly } from './useComputedAssembly'
import { ImmediateUpdater, useEditableModel } from './useEditableModel'
import { useProject } from './useProject'
import { useTranslation } from './useTranslation'

export type UseEditableComponentResult = {
  component: ComponentSchema
  editableComponent: EditableSchema<ComponentSchema>
  validationIssues: IssuesSchema<ComponentSchema>
  setComponent: (component: EditableSchema<ComponentSchema>) => void
  setComponentImmediately: (update: ImmediateUpdater<ComponentSchema>) => void
}

export const useEditableComponent = (componentId: string): UseEditableComponentResult => {
  const { project } = useProject()
  const { assembly, accessor } = useAssembly()
  const { computedAssembly } = useComputedAssembly()
  const component = accessor.component.byId(componentId)
  const { updateComponent } = useAssemblyOperations(assembly.id)
  const { t } = useTranslation()
  const context = useMemo<ComponentBasedValidationContextSchema>(
    () => ({ computedAssembly, language: LANGUAGE, project, assembly, t: t.validation }),
    [computedAssembly, project, assembly, t.validation],
  )

  const commit = useCallback(
    (updatedComponent: ComponentSchema): void => {
      updateComponent({ component: updatedComponent })
    },
    [updateComponent],
  )

  const { editableValue, setValue, setValueImmediately, validationIssues } = useEditableModel({
    commit,
    context,
    isEqual: optionalComparators.component,
    validate: validateComponentSchema,
    value: component,
    throttle: HOT_EDITOR_THROTTLE,
  })

  return {
    component,
    editableComponent: editableValue,
    setComponent: setValue,
    setComponentImmediately: setValueImmediately,
    validationIssues,
  }
}
