import { useCallback, useEffect, useEffectEvent, useMemo, useState } from 'react'

import { GOMB_EXTENSION } from '../../common/constants/fileExtensions'
import { useAsyncGuard } from '../../common/hooks/useAsyncGuard'
import { useTranslation } from '../../common/hooks/useTranslation'
import { Loadable } from '../../common/loadable'
import type { IssueSchema } from '../../common/schemas/issues'
import type { LoadableSchema } from '../../common/schemas/loadable'
import type { TranslationSchema } from '../../common/translations/translationSchema'
import { electronApi } from '../electronApi'
import type { FileValidateCreatePathResponseSchema } from '../schemas/electronApi'

type UseCreateProjectFilePathResult = {
  filePath: string
  filePathIssue: LoadableSchema<IssueSchema | undefined>
  isManuallyModified: boolean
  onFilePathChange: (filePath: string) => void
  onFilePathReset: () => void
  onFilePickerButtonPressed: () => Promise<void>
}

export const useCreateProjectFilePath = (projectName: string): UseCreateProjectFilePathResult => {
  const [filePath, setFilePath] = useState<LoadableSchema<string>>(Loadable.uninitialized())
  const [filePathValidationIssue, setFilePathValidationIssue] = useState<LoadableSchema<IssueSchema | undefined>>(
    Loadable.uninitialized(),
  )
  const [isManuallyModified, setIsManuallyModified] = useState(false)
  const { createGuard: createSuggestionGuard, invalidate: invalidateSuggestion } = useAsyncGuard()
  const { createGuard: createValidationGuard, invalidate: invalidateValidation } = useAsyncGuard()
  const { t } = useTranslation()

  const loadSuggestedFilePath = useEffectEvent(async (fileName: string): Promise<void> => {
    const runIfCurrent = createSuggestionGuard()

    setFilePath((currentFilePath): LoadableSchema<string> => {
      return Loadable.hasValue(currentFilePath) ? Loadable.loadingWith(currentFilePath.data) : Loadable.loading()
    })

    try {
      const response = await electronApi.suggestPath({
        extension: GOMB_EXTENSION,
        fileName,
        type: 'suggest-path',
      })

      const filePathResult: LoadableSchema<string> =
        response.type === 'error' ? Loadable.failed() : Loadable.loaded(response.filePath)

      return runIfCurrent<void>(() => {
        setFilePath(filePathResult)
      })
    } catch (error) {
      return runIfCurrent<void>(() => {
        setFilePath(Loadable.failed(error))
      })
    }
  })

  const validateFilePath = useEffectEvent(async (path: string): Promise<void> => {
    const runIfCurrent = createValidationGuard()

    setFilePathValidationIssue((currentFilePathIssue): LoadableSchema<IssueSchema | undefined> => {
      return Loadable.hasValue(currentFilePathIssue)
        ? Loadable.loadingWith(currentFilePathIssue.data)
        : Loadable.loading()
    })

    try {
      const response = await electronApi.validateCreatePath({ filePath: path, type: 'validate-create-path' })

      runIfCurrent<void>(() => {
        setFilePathValidationIssue(Loadable.loaded(getFilePathIssue(response, t.validation)))
      })
    } catch {
      runIfCurrent<void>(() => {
        setFilePathValidationIssue(
          Loadable.loaded({
            message: t.validation.file.validationFailed,
            severity: 'error',
          }),
        )
      })
    }
  })

  useEffect(() => {
    if (isManuallyModified) {
      return
    }

    loadSuggestedFilePath(projectName)
  }, [isManuallyModified, projectName])

  useEffect(() => {
    if (!Loadable.hasValue(filePath)) {
      return
    }

    validateFilePath(filePath.data)
  }, [filePath])

  const onFilePathChange = useCallback(
    (updatedFilePath: string): void => {
      invalidateSuggestion()
      invalidateValidation()

      setIsManuallyModified(true)
      setFilePath(Loadable.loaded(updatedFilePath))
      setFilePathValidationIssue((currentFilePathIssue): LoadableSchema<IssueSchema | undefined> => {
        return Loadable.hasValue(currentFilePathIssue)
          ? Loadable.loadingWith(currentFilePathIssue.data)
          : Loadable.loading()
      })
    },
    [invalidateSuggestion, invalidateValidation],
  )

  const onFilePathReset = useCallback((): void => {
    invalidateSuggestion()

    setIsManuallyModified(false)
    setFilePath((currentFilePath): LoadableSchema<string> => {
      return Loadable.hasValue(currentFilePath) ? Loadable.loadingWith(currentFilePath.data) : Loadable.loading()
    })
  }, [invalidateSuggestion])

  const onFilePickerButtonPressed = useCallback(async (): Promise<void> => {
    const response = await electronApi.dialog({
      buttonLabel: t.nativeDialogs.createProjectPath.positiveAction,
      defaultPath: Loadable.get(filePath),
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

    if (response.type === 'error') {
      invalidateValidation()

      setFilePathValidationIssue(
        Loadable.loaded({
          message: t.validation.file.validationFailed,
          severity: 'error',
        }),
      )
      return
    }

    onFilePathChange(response.filePath)
  }, [filePath, invalidateValidation, onFilePathChange, t])

  const filePathIssue = useMemo<LoadableSchema<IssueSchema | undefined>>(() => {
    return Loadable.merge([filePath, filePathValidationIssue], (_filePath, issue): IssueSchema | undefined => issue)
  }, [filePath, filePathValidationIssue])

  return {
    filePath: Loadable.get(filePath, ''),
    filePathIssue,
    isManuallyModified,
    onFilePathChange,
    onFilePathReset,
    onFilePickerButtonPressed,
  }
}

const getFilePathIssue = (
  response: FileValidateCreatePathResponseSchema,
  t: TranslationSchema['validation'],
): IssueSchema | undefined => {
  switch (response.type) {
    case 'create-path-available':
      return undefined
    case 'create-path-existing':
      return { message: t.file.existing, severity: 'warning' }
    case 'create-path-invalid':
      return { message: t.file.invalid, severity: 'error' }
    case 'error':
      return { message: t.file.validationFailed, severity: 'error' }
  }
}
