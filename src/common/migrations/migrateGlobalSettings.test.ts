import { describe, expect, it } from 'vitest'
import type { GlobalSettingsMigrationContextSchema } from '../schemas/migration'
import { createDefaultGlobalSettings } from '../utils/createDefaultGlobalSettings'
import { CURRENT_GLOBAL_SETTINGS_VERSION } from './globalSettings/migrations'
import { migrateGlobalSettings } from './migrateGlobalSettings'

const fixture = () => createDefaultGlobalSettings({ language: 'en-GB', theme: 'dark' })
const context: GlobalSettingsMigrationContextSchema = { defaults: fixture() }

describe('migrateGlobalSettings', () => {
  it.each(['missing', 'zero'])(
    'initializes a %s version and prunes the legacy field without mutating input',
    (kind) => {
      const settings = fixture()
      const input = { ...settings, version: '0.4.12' }
      if (kind === 'missing') {
        Reflect.deleteProperty(input, '$version')
      } else {
        input.$version = 0
      }
      const snapshot = structuredClone(input)
      expect(migrateGlobalSettings(input, context)).toEqual(settings)
      expect(input).toEqual(snapshot)
    },
  )

  it('preserves current settings and prunes unknown fields on a copy', () => {
    const settings = fixture()
    const input = { ...settings, version: 'not interpreted', extra: true }
    const snapshot = structuredClone(input)
    expect(migrateGlobalSettings(input, context)).toEqual(settings)
    expect(input).toEqual(snapshot)
  })

  it('rejects incomplete settings instead of supplying defaults', () => {
    expect(() => migrateGlobalSettings({ app: { theme: 'dark' } }, context)).toThrow()
    expect(() => migrateGlobalSettings({}, context)).toThrow()
    const settings = fixture()
    settings.ui.splitterSizes = ['250px', '350px']
    Reflect.deleteProperty(settings.ui.splitterSizes, '1')
    expect(() => migrateGlobalSettings(settings, context)).toThrow()
  })

  it('rejects unsupported versions', () => {
    expect(() =>
      migrateGlobalSettings({ ...fixture(), $version: CURRENT_GLOBAL_SETTINGS_VERSION + 1 }, context),
    ).toThrow()
  })

  it('uses the registry version for new settings and preserves them through save and reload', () => {
    const settings = fixture()
    expect(settings.$version).toBe(CURRENT_GLOBAL_SETTINGS_VERSION)
    expect(migrateGlobalSettings(JSON.parse(JSON.stringify(settings)), context)).toEqual(settings)
  })
})
