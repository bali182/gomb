import type { ProjectMigrationContextSchema } from '../schemas/migration'
import type { ProjectSchema } from '../schemas/project'
import { assertAndPruneProjectSchema } from '../typia'
import { migrateVersionedObject } from './migrateVersionedObject'
import { PROJECT_MIGRATIONS } from './project/migrations'

export const migrateProject = (input: unknown, context: ProjectMigrationContextSchema): ProjectSchema => {
  return assertAndPruneProjectSchema(migrateVersionedObject(input, PROJECT_MIGRATIONS, context))
}
