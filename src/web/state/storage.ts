import { migrateGlobalSettings } from '../../common/migrations/migrateGlobalSettings'
import type { ProjectReferenceSchema } from '../../common/schemas/project'
import type { GlobalSettingsSchema } from '../../common/schemas/settings'

import { assertProjectReferenceSchema } from '../../common/typia'

type StorageKey = 'global-settings' | 'projects'

export const readGlobalSettingsFromStorage = (defaultValue: GlobalSettingsSchema): GlobalSettingsSchema => {
  return safeReadStorage<GlobalSettingsSchema>('global-settings', defaultValue, (raw) =>
    migrateGlobalSettings(raw, { defaults: defaultValue }),
  )
}

export const saveGlobalSettingsToStorage = (settings: GlobalSettingsSchema): void => {
  safeWriteStorage('global-settings', settings)
}

export const readProjectsFromStorage = (): ProjectReferenceSchema[] => {
  return safeReadStorage<ProjectReferenceSchema[]>('projects', [], (raw) => {
    if (!Array.isArray(raw)) {
      throw new Error('Expected projects array')
    }
    return raw.map((project) => assertProjectReferenceSchema(project))
  })
}

export const saveProjectsToStorage = (projects: ProjectReferenceSchema[]): void => {
  // Do not use safeWriteStorage here: it swallows errors, but migration/import
  // must fail when the project cannot be saved.
  localStorage.setItem('projects', JSON.stringify(projects))
}

const safeReadStorage = <T>(key: StorageKey, defaultValue: T, parse: (raw: unknown) => T): T => {
  try {
    const storedValue = localStorage.getItem(key)

    if (storedValue === null) {
      return defaultValue
    }

    const parsedValue: unknown = JSON.parse(storedValue)
    return parse(parsedValue)
  } catch (error) {
    try {
      localStorage.removeItem(key)
    } catch (removeError) {
      console.error(`Unable to remove invalid stored ${key}:`, removeError)
    }

    console.error(`Unable to read stored ${key}:`, error)
    return defaultValue
  }
}

const safeWriteStorage = <T>(key: StorageKey, value: T): void => {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch (error) {
    console.error(`Unable to save ${key}:`, error)
  }
}
