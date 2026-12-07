import type { GlobalSettingsMigrationContextSchema, MigrationSchema } from '../../schemas/migration'
import { getCurrentMigrationVersion } from '../getCurrentMigrationVersion'
import { initializeVersion } from './001-initializeVersion'
import { addRecentProjectVersion } from './002-addRecentProjectVersion'

export const GLOBAL_SETTINGS_MIGRATIONS: readonly MigrationSchema<GlobalSettingsMigrationContextSchema>[] = [
  initializeVersion,
  addRecentProjectVersion,
]

export const CURRENT_GLOBAL_SETTINGS_VERSION = getCurrentMigrationVersion(GLOBAL_SETTINGS_MIGRATIONS)
