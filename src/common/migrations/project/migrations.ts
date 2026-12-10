import type { MigrationSchema, ProjectMigrationContextSchema } from '../../schemas/migration'
import { getCurrentMigrationVersion } from '../getCurrentMigrationVersion'
import { v001_initializeVersion } from './v001_initializeVersion'
import { v002_extractPocketItems } from './v002_extractPocketItems'

export const PROJECT_MIGRATIONS: readonly MigrationSchema<ProjectMigrationContextSchema>[] = [
  v001_initializeVersion,
  v002_extractPocketItems,
]

export const CURRENT_PROJECT_VERSION = getCurrentMigrationVersion(PROJECT_MIGRATIONS)
