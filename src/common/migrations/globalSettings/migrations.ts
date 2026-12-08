import type { GlobalSettingsMigrationContextSchema, MigrationSchema } from '../../schemas/migration'
import { getCurrentMigrationVersion } from '../getCurrentMigrationVersion'
import { v001_initializeVersion } from './v001_initializeVersion'
import { v002_addRecentProjectVersion } from './v002_addRecentProjectVersion'

export const GLOBAL_SETTINGS_MIGRATIONS: readonly MigrationSchema<GlobalSettingsMigrationContextSchema>[] = [
  v001_initializeVersion,
  v002_addRecentProjectVersion,
]

export const CURRENT_GLOBAL_SETTINGS_VERSION = getCurrentMigrationVersion(GLOBAL_SETTINGS_MIGRATIONS)
