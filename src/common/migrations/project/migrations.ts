import type { MigrationSchema, ProjectMigrationContextSchema } from '../../schemas/migration'
import { getCurrentMigrationVersion } from '../getCurrentMigrationVersion'
import { v001_initializeVersion } from './v001_initializeVersion'

export const PROJECT_MIGRATIONS: readonly MigrationSchema<ProjectMigrationContextSchema>[] = [v001_initializeVersion]

export const CURRENT_PROJECT_VERSION = getCurrentMigrationVersion(PROJECT_MIGRATIONS)
