import { defaultColorSettings, defaultStitchingSettings } from '../defaultStates'
import { CURRENT_PROJECT_VERSION } from '../migrations/project/migrations'
import type { ProjectSchema } from '../schemas/project'
import { IdGenerator } from './random/IdGenerator'

export const createProject = (name: string): ProjectSchema => {
  return {
    id: new IdGenerator().get('project'),
    name,
    $version: CURRENT_PROJECT_VERSION,
    subProjects: [],
    colorSettings: { ...defaultColorSettings },
    stitchingSettings: { ...defaultStitchingSettings },
  }
}
