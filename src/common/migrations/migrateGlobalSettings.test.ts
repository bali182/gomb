import { describe, expect, it } from 'vitest'
import type { GlobalSettingsMigrationContextSchema } from '../schemas/migration'
import { createDefaultGlobalSettings } from '../utils/createDefaultGlobalSettings'
import { CURRENT_GLOBAL_SETTINGS_VERSION, GLOBAL_SETTINGS_MIGRATIONS } from './globalSettings/migrations'
import { migrateGlobalSettings } from './migrateGlobalSettings'
import { migrateVersionedObject } from './migrateVersionedObject'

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

  it('adds pocket item settings to version 2 without altering the existing sections or edit settings', () => {
    const input = {
      $version: 2,
      ui: {
        splitterSizes: ['auto', '420px'],
        treeSections: {
          components: { open: true, size: 2 },
          openings: { open: true, size: 3 },
          bindings: { open: false, size: 4 },
        },
      },
      edit: { step: 0.1, addBaseColor: true },
    }
    const snapshot = structuredClone(input)
    const result = migrateVersionedObject(input, GLOBAL_SETTINGS_MIGRATIONS, context)
    expect(result).toEqual({
      $version: 3,
      ui: {
        ...input.ui,
        treeSections: { ...input.ui.treeSections, pocketItems: { open: false, size: 1 } },
      },
      edit: { ...input.edit, pocketItemOrientation: 'landscape' },
    })
    expect(input).toEqual(snapshot)
  })

  it('round-trips the pocket item tree section and portrait preference in version 3', () => {
    const settings = fixture()
    settings.ui.treeSections.pocketItems = { open: true, size: 2 }
    settings.edit.pocketItemOrientation = 'portrait'

    const loaded = migrateGlobalSettings(JSON.parse(JSON.stringify(settings)), context)
    expect(loaded.$version).toBe(3)
    expect(loaded).toEqual(settings)
  })
})
