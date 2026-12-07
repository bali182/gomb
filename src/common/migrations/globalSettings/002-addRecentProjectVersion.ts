import { query } from 'jsonpathly'
import type { GlobalSettingsMigrationContextSchema, MigrationSchema } from '../../schemas/migration'
import { isRecord } from '../../utils/isRecord'

export const addRecentProjectVersion: MigrationSchema<GlobalSettingsMigrationContextSchema> = {
  $version: 2,
  migrate: (input) => {
    const recentProjects = query(input, '$.recentProjects.*', { returnArray: true })
    if (Array.isArray(recentProjects)) {
      for (const recentProject of recentProjects.filter(isRecord)) {
        recentProject.$version = 0
      }
    }
    input.$version = 2
  },
}
