import type { GlobalSettingsMigrationContextSchema, MigrationSchema } from '../../schemas/migration'
import { getCurrentMigrationVersion } from '../getCurrentMigrationVersion'
import { v001_initializeVersion } from './v001_initializeVersion'
import { v002_addRecentProjectVersion } from './v002_addRecentProjectVersion'
import { v003_addPocketItemSettings } from './v003_addPocketItemSettings'

export const GLOBAL_SETTINGS_MIGRATIONS: readonly MigrationSchema<GlobalSettingsMigrationContextSchema>[] = [
  v001_initializeVersion,
  v002_addRecentProjectVersion,
  v003_addPocketItemSettings,
]

export const CURRENT_GLOBAL_SETTINGS_VERSION = getCurrentMigrationVersion(GLOBAL_SETTINGS_MIGRATIONS)
