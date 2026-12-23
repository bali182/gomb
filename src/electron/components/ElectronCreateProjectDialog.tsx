import { useCallback, useEffect, useEffectEvent, useLayoutEffect, useMemo, useState, type FC } from 'react'
import { useNavigate } from 'react-router'
import { NameGenerator } from '../../common/utils/factory/NameGenerator'
import { ReadonlyModelObjectFactory } from '../../common/utils/factory/ReadonlyModelObjectFactory'

import { CreateProjectColorsPage } from '../../common/components/create-project/CreateProjectColorsPage'
import { CreateProjectStitchingPage } from '../../common/components/create-project/CreateProjectStitchingPage'
import { CreateProjectStrokePage } from '../../common/components/create-project/CreateProjectStrokePage'
import { WizardDialog } from '../../common/components/wizard/WizardDialog'
import { WizardNavigation } from '../../common/components/wizard/WizardNavigation'
import { WizardPages } from '../../common/components/wizard/WizardPages'
import { WizardSteps } from '../../common/components/wizard/WizardSteps'
import { LANGUAGE } from '../../common/constants/language'
import { useEditableModel } from '../../common/hooks/useEditableModel'
import { useTranslation } from '../../common/hooks/useTranslation'
import { Loadable } from '../../common/loadable'
import { addAssembly } from '../../common/operations/project/addAssembly'
import type { IssueSchema } from '../../common/schemas/issues'
import type { LoadableSchema } from '../../common/schemas/loadable'
import type { ProjectSchema } from '../../common/schemas/project'
import type { ProjectBasedValidationContextSchema } from '../../common/schemas/validation'
import { createProject } from '../../common/utils/createProject'
import { IdGenerator } from '../../common/utils/random/IdGenerator'
import { validateProjectSchema } from '../../common/validators/validateProjectSchema'
import { electronApi } from '../electronApi'
import { electronAppRoutes } from '../electronAppRoutes'
import { canSaveToFilePath } from '../utils/filePathValidation'
import { ElectronCreateProjectBasicsPage } from './create-project/ElectronCreateProjectBasicsPage'
import type { ElectronCreateProjectWizardData } from './create-project/types'

type ElectronCreateProjectDialogProps = {
  isOpen: boolean
  onOpenChange: (isOpen: boolean) => void
}

export const ElectronCreateProjectDialog: FC<ElectronCreateProjectDialogProps> = ({ isOpen, onOpenChange }) => {
  const navigate = useNavigate()
  const { t } = useTranslation()

  const createEmptyProject = useCallback((): ProjectSchema => {
    return createProject(t.defaultNames.project)
  }, [t.defaultNames.project])

  const [project, setProject] = useState<ProjectSchema>(() => createEmptyProject())

  const [filePath, setFilePath] = useState<LoadableSchema<string, IssueSchema>>(Loadable.uninitialized())
  const [result, setResult] = useState<LoadableSchema<string, readonly IssueSchema[]>>(Loadable.uninitialized())

  const resetProject = useEffectEvent((): void => {
    setProject(createEmptyProject())
    setFilePath(Loadable.uninitialized())
    setResult(Loadable.uninitialized())
  })

  useLayoutEffect(() => {
    if (isOpen) {
      resetProject()
    }
  }, [isOpen])

  useEffect(() => {
    if (result.type === 'loaded') {
      void navigate(result.data)
    }
  }, [navigate, result])

  const context = useMemo<ProjectBasedValidationContextSchema>(
    () => ({ language: LANGUAGE, projects: [], t: t.validation }),
    [t.validation],
  )

  const commit = useCallback((updatedProject: ProjectSchema): void => {
    setProject(updatedProject)
  }, [])

  const { editableValue, setValue, validationIssues } = useEditableModel({
    commit,
    context,
    validate: validateProjectSchema,
    value: project,
  })
  const data = useMemo<ElectronCreateProjectWizardData>(
    () => ({ project, editableValue, issues: validationIssues, filePath }),
    [project, editableValue, validationIssues, filePath],
  )
  const onDataChange = useCallback(
    (updatedData: ElectronCreateProjectWizardData): void => {
      if (updatedData.editableValue !== editableValue) {
        setValue(updatedData.editableValue)
      }
      if (updatedData.filePath !== filePath) {
        setFilePath(updatedData.filePath)
      }
    },
    [editableValue, filePath, setValue],
  )

  const handleSubmit = useCallback(
    async (submittedData: ElectronCreateProjectWizardData): Promise<void> => {
      setResult(Loadable.loading())

      try {
        const validationResult = validateProjectSchema(submittedData.editableValue, project, context)
        if (validationResult.isValid && canSaveToFilePath(submittedData.filePath)) {
          const { project: createdProject, assembly: initialAssembly } = addAssembly(validationResult.value, {
            modelFactory: new ReadonlyModelObjectFactory(new IdGenerator(), new NameGenerator(t)),
            faceNames: t.project.editors.enums.components.rootPanelFaceName,
          })
          const response = await electronApi.write({
            contents: JSON.stringify(createdProject, null, 2),
            filePath: submittedData.filePath.data,
            type: 'write',
          })

          if (response.type !== 'error') {
            setResult(Loadable.loaded(electronAppRoutes.subProject(submittedData.filePath.data, initialAssembly.id)))
            return
          }
        }
      } catch {
        // Report the create failure through the dialog.
      }

      setResult(Loadable.failed([{ message: t.dialogs.createProject.errors.saveFailed, severity: 'error' }]))
    },
    [context, project, t],
  )

  return (
    <WizardDialog
      height="49rem"
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      title={t.dialogs.createProject.title}
      data={data}
      onDataChange={onDataChange}
      onSubmit={handleSubmit}
      result={result}
      steps={<WizardSteps />}
      pages={
        <WizardPages>
          <ElectronCreateProjectBasicsPage />
          <CreateProjectStitchingPage />
          <CreateProjectColorsPage />
          <CreateProjectStrokePage />
        </WizardPages>
      }
      footer={
        <WizardNavigation
          backLabel={t.dialogs.createProject.actions.back}
          nextLabel={t.dialogs.createProject.actions.next}
          submitLabel={t.dialogs.createProject.actions.submit}
        />
      }
    />
  )
}
