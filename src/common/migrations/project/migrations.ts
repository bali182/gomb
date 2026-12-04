import type { MigrationSchema, ProjectMigrationContextSchema } from '../../schemas/migration'
import { getCurrentMigrationVersion } from '../getCurrentMigrationVersion'
import { initializeVersion } from './001-initializeVersion'

export const PROJECT_MIGRATIONS: readonly MigrationSchema<ProjectMigrationContextSchema>[] = [initializeVersion]

export const CURRENT_PROJECT_VERSION = getCurrentMigrationVersion(PROJECT_MIGRATIONS)
