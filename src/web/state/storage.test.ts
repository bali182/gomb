import { afterEach, describe, expect, it, vi } from 'vitest'

import { CURRENT_GLOBAL_SETTINGS_VERSION } from '../../common/migrations/globalSettings/migrations'
import { createDefaultGlobalSettings } from '../../common/utils/createDefaultGlobalSettings'
import { readGlobalSettingsFromStorage } from './storage'

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('readGlobalSettingsFromStorage', () => {
  it('loads migrated settings without writing them during read', () => {
    const stored = createDefaultGlobalSettings({ language: 'en-GB', theme: 'dark' })
    Reflect.deleteProperty(stored, '$version')
    const getItem = vi.fn().mockReturnValue(JSON.stringify({ ...stored, version: '0.4.12' }))
    const removeItem = vi.fn()
    const setItem = vi.fn()
    vi.stubGlobal('localStorage', { getItem, removeItem, setItem })

    const defaults = createDefaultGlobalSettings({ language: 'en-GB', theme: 'light' })
    const settings = readGlobalSettingsFromStorage(defaults)

    expect(settings.$version).toBe(CURRENT_GLOBAL_SETTINGS_VERSION)
    expect(settings.app).toEqual({ ...defaults.app, theme: 'dark' })
    expect(settings.edit).toEqual(defaults.edit)
    expect(removeItem).not.toHaveBeenCalled()
    expect(setItem).not.toHaveBeenCalled()
  })
})
