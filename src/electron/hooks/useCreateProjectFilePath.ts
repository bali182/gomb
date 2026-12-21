import { useCallback, useEffectEvent, useLayoutEffect, useState } from 'react'

import { GOMB_EXTENSION } from '../../common/constants/fileExtensions'
import { useAsyncGuard } from '../../common/hooks/useAsyncGuard'
import { useTranslation } from '../../common/hooks/useTranslation'
import { Loadable } from '../../common/loadable'
import type { IssueSchema } from '../../common/schemas/issues'
import type { LoadableSchema } from '../../common/schemas/loadable'
import { electronApi } from '../electronApi'
import { getFilePathValidation } from '../utils/filePathValidation'

type UseCreateProjectFilePathResult = {
  editedFilePath: string
  filePath: LoadableSchema<string, IssueSchema>
  isManuallyModified: boolean
  onFilePathChange: (filePath: string) => void
  onFilePathReset: () => void
  onFilePickerButtonPressed: () => Promise<void>
}

export const useCreateProjectFilePath = (projectName: string): UseCreateProjectFilePathResult => {
  const [editedFilePath, setEditedFilePath] = useState('')
  const [filePath, setFilePath] = useState<LoadableSchema<string, IssueSchema>>(Loadable.uninitialized())
  const [isManuallyModified, setIsManuallyModified] = useState(false)
  const { createGuard: createSuggestionGuard, invalidate: invalidateSuggestion } = useAsyncGuard()
  const { createGuard: createValidationGuard, invalidate: invalidateValidation } = useAsyncGuard()
  const { t } = useTranslation()

  const validateFilePath = useCallback(
    async (path: string): Promise<void> => {
      const runIfCurrent = createValidationGuard()
      setFilePath(Loadable.loading())

      try {
        const response = await electronApi.validateCreatePath({ filePath: path, type: 'validate-create-path' })
        runIfCurrent(() => setFilePath(getFilePathValidation(path, response, t)))
      } catch {
        runIfCurrent(() =>
          setFilePath(Loadable.failed({ message: t.validation.file.validationFailed, severity: 'error' })),
        )
      }
    },
    [createValidationGuard, t],
  )

  const loadSuggestedFilePath = useEffectEvent(async (fileName: string): Promise<void> => {
    const runIfCurrent = createSuggestionGuard()
    invalidateValidation()
    setFilePath(Loadable.loading())

    try {
      const response = await electronApi.suggestPath({ extension: GOMB_EXTENSION, fileName, type: 'suggest-path' })
      if (response.type === 'suggested-path') {
        return runIfCurrent(() => {
          setEditedFilePath(response.filePath)
          return validateFilePath(response.filePath)
        })
      }
    } catch {
      // The suggestion failure is reported through the same field as validation errors.
    }

    runIfCurrent(() => setFilePath(Loadable.failed({ message: t.validation.file.validationFailed, severity: 'error' })))
  })

  useLayoutEffect(() => {
    if (!isManuallyModified) {
      void loadSuggestedFilePath(projectName)
    }
  }, [isManuallyModified, projectName])

  const onFilePathChange = useCallback(
    (updatedFilePath: string): void => {
      invalidateSuggestion()
      setIsManuallyModified(true)
      setEditedFilePath(updatedFilePath)
      void validateFilePath(updatedFilePath)
    },
    [invalidateSuggestion, validateFilePath],
  )

  const onFilePathReset = useCallback((): void => {
    invalidateSuggestion()
    invalidateValidation()
    setIsManuallyModified(false)
    setFilePath(Loadable.loading())
  }, [invalidateSuggestion, invalidateValidation])

  const onFilePickerButtonPressed = useCallback(async (): Promise<void> => {
    try {
      const response = await electronApi.dialog({
        buttonLabel: t.nativeDialogs.createProjectPath.positiveAction,
        defaultPath: editedFilePath,
        fileFilter: {
          extension: GOMB_EXTENSION,
          name: t.nativeDialogs.createProjectPath.extensionName,
        },
        title: t.nativeDialogs.createProjectPath.title,
        type: 'write',
      })

      if (response.type === 'cancelled') {
        return
      }
      if (response.type !== 'error') {
        onFilePathChange(response.filePath)
        return
      }
    } catch {
      // A rejected picker request is reported like an error response.
    }

    invalidateSuggestion()
    invalidateValidation()
    setFilePath(Loadable.failed({ message: t.validation.file.validationFailed, severity: 'error' }))
  }, [editedFilePath, invalidateSuggestion, invalidateValidation, onFilePathChange, t])

  return {
    editedFilePath,
    filePath,
    isManuallyModified,
    onFilePathChange,
    onFilePathReset,
    onFilePickerButtonPressed,
  }
}
