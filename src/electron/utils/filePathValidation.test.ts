import { describe, expect, it } from 'vitest'

import { Loadable } from '../../common/loadable'
import { EN } from '../../common/translations/en'
import { canSaveToFilePath, getFilePathValidation } from './filePathValidation'

const filePath = '/projects/example.project'
const messages = EN.validation.file

describe('project file path validation', () => {
  it('accepts an available path', () => {
    const validation = getFilePathValidation(filePath, { type: 'create-path-available' }, EN)

    expect(validation).toEqual(Loadable.loaded(filePath))
    expect(canSaveToFilePath(validation)).toBe(true)
  })

  it('retains the path and allows saving with an existing-file warning', () => {
    const validation = getFilePathValidation(filePath, { type: 'create-path-existing' }, EN)

    expect(validation).toEqual(Loadable.failedWith(filePath, { message: messages.existing, severity: 'warning' }))
    expect(canSaveToFilePath(validation)).toBe(true)
  })

  it('blocks saving to an invalid path', () => {
    const validation = getFilePathValidation(filePath, { type: 'create-path-invalid' }, EN)

    expect(validation).toEqual(Loadable.failed({ message: messages.invalid, severity: 'error' }))
    expect(canSaveToFilePath(validation)).toBe(false)
  })

  it('blocks saving if the validation request fails', () => {
    const validation = getFilePathValidation(filePath, { type: 'error' }, EN)

    expect(validation).toEqual(Loadable.failed({ message: messages.validationFailed, severity: 'error' }))
    expect(canSaveToFilePath(validation)).toBe(false)
  })

  it('blocks saving while validation is pending, even with a retained path', () => {
    expect(canSaveToFilePath(Loadable.loading())).toBe(false)
    expect(canSaveToFilePath(Loadable.loadingWith(filePath))).toBe(false)
  })

  it('requires a warning to save using a retained path after failure', () => {
    expect(canSaveToFilePath(Loadable.failedWith(filePath))).toBe(false)
    expect(canSaveToFilePath(Loadable.failedWith(filePath, { message: messages.invalid, severity: 'error' }))).toBe(
      false,
    )
  })
})
