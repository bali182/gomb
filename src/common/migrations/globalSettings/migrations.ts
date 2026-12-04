import type { GlobalSettingsMigrationContextSchema, MigrationSchema } from '../../schemas/migration'
import { getCurrentMigrationVersion } from '../getCurrentMigrationVersion'
import { initializeVersion } from './001-initializeVersion'

export const GLOBAL_SETTINGS_MIGRATIONS: readonly MigrationSchema<GlobalSettingsMigrationContextSchema>[] = [
  initializeVersion,
]

export const CURRENT_GLOBAL_SETTINGS_VERSION = getCurrentMigrationVersion(GLOBAL_SETTINGS_MIGRATIONS)
