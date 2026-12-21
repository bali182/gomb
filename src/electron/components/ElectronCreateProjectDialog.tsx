import { useCallback, useMemo, useState, type FC } from 'react'
import { useNavigate } from 'react-router'
import { NameGenerator } from '../../common/utils/factory/NameGenerator'
import { ReadonlyModelObjectFactory } from '../../common/utils/factory/ReadonlyModelObjectFactory'

import { EditDialog } from '../../common/components/EditDialog'
import { toaster } from '../../common/components/Toaster'
import { LANGUAGE } from '../../common/constants/language'
import { useEditableModel } from '../../common/hooks/useEditableModel'
import { useTranslation } from '../../common/hooks/useTranslation'
import { addAssembly } from '../../common/operations/project/addAssembly'
import type { ProjectSchema } from '../../common/schemas/project'
import type { ProjectBasedValidationContextSchema } from '../../common/schemas/validation'
import { createProject } from '../../common/utils/createProject'
import { hasValidationErrors } from '../../common/utils/hasValidationErrors'
import { IdGenerator } from '../../common/utils/random/IdGenerator'
import { validateProjectSchema } from '../../common/validators/validateProjectSchema'
import { electronApi } from '../electronApi'
import { electronAppRoutes } from '../electronAppRoutes'
import { useCreateProjectFilePath } from '../hooks/useCreateProjectFilePath'
import { canSaveToFilePath } from '../utils/filePathValidation'
import { ElectronProjectSettingsEditor } from './project-settings-editors/ElectronProjectSettingsEditor'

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

  const resetProject = useCallback((): void => {
    setProject(createEmptyProject())
  }, [createEmptyProject])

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
  const createProjectFilePath = useCreateProjectFilePath(editableValue.name)
  const { editedFilePath, filePath } = createProjectFilePath
  const isCreateDisabled = hasValidationErrors<ProjectSchema>(validationIssues) || !canSaveToFilePath(filePath)

  const showSaveFailedToast = useCallback((): void => {
    toaster.create({
      description: t.dialogs.createProject.errors?.saveFailed,
      type: 'error',
    })
  }, [t.dialogs.createProject.errors?.saveFailed])

  const handleSubmit = useCallback(async (): Promise<void> => {
    if (isCreateDisabled || !canSaveToFilePath(filePath)) {
      return
    }

    const validationResult = validateProjectSchema(editableValue, project, context)

    if (!validationResult.isValid) {
      showSaveFailedToast()
      return
    }

    const { project: createdProject, assembly: initialAssembly } = addAssembly(validationResult.value, {
      modelFactory: new ReadonlyModelObjectFactory(new IdGenerator(), new NameGenerator(t)),
      faceNames: t.project.editors.enums.components.rootPanelFaceName,
    })

    const response = await electronApi.write({
      contents: JSON.stringify(createdProject, null, 2),
      filePath: filePath.data,
      type: 'write',
    })

    if (response.type === 'error') {
      showSaveFailedToast()
      return
    }

    onOpenChange(false)
    navigate(electronAppRoutes.subProject(filePath.data, initialAssembly.id))
  }, [context, editableValue, filePath, isCreateDisabled, navigate, onOpenChange, project, showSaveFailedToast, t])

  return (
    <EditDialog
      canSubmit={!isCreateDisabled}
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      onResetData={resetProject}
      onSubmit={handleSubmit}
      submit={t.dialogs.createProject.positiveAction}
      title={t.dialogs.createProject.title}
    >
      <ElectronProjectSettingsEditor
        editable={editableValue}
        editedFilePath={editedFilePath}
        filePath={filePath}
        isFilePathManuallyModified={createProjectFilePath.isManuallyModified}
        issues={validationIssues}
        onChange={setValue}
        onFilePathChange={createProjectFilePath.onFilePathChange}
        onFilePathReset={createProjectFilePath.onFilePathReset}
        onFilePickerButtonPressed={createProjectFilePath.onFilePickerButtonPressed}
      />
    </EditDialog>
  )
}
