import { Loadable } from '../../common/loadable'
import type { IssueSchema } from '../../common/schemas/issues'
import type { LoadableSchema, LoadableWithValueSchema } from '../../common/schemas/loadable'
import type { TranslationSchema } from '../../common/translations/translationSchema'
import type { FileValidateCreatePathResponseSchema } from '../schemas/electronApi'

export const getFilePathValidation = (
  filePath: string,
  response: FileValidateCreatePathResponseSchema,
  t: TranslationSchema,
): LoadableSchema<string, IssueSchema> => {
  switch (response.type) {
    case 'create-path-available':
      return Loadable.loaded(filePath)
    case 'create-path-existing':
      return Loadable.failedWith(filePath, { message: t.validation.file.existing, severity: 'warning' })
    case 'create-path-invalid':
      return Loadable.failed({ message: t.validation.file.invalid, severity: 'error' })
    case 'error':
      return Loadable.failed({ message: t.validation.file.validationFailed, severity: 'error' })
  }
}

export const canSaveToFilePath = (
  validation: LoadableSchema<string, IssueSchema>,
): validation is LoadableWithValueSchema<string, IssueSchema> =>
  validation.type === 'loaded' || (validation.type === 'failed-with-value' && validation.error?.severity === 'warning')
