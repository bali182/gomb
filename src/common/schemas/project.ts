import { HasIdentitySchema, HasVersionSchema } from './common'
import { ColorSettingsSchema } from './settings'
import { StitchLineCommonConfigSchema } from './stitching'
import { ComputedSubProjectSchema, SubProjectSchema } from './subProject'

export type ProjectSchema = HasIdentitySchema &
  HasVersionSchema & {
    subProjects: SubProjectSchema[]
    stitchingSettings: StitchLineCommonConfigSchema
    colorSettings: ColorSettingsSchema
  }

export type ComputedProjectSchema = HasIdentitySchema & {
  subProjects: ComputedSubProjectSchema[]
}

export type ProjectReferenceSchema = HasIdentitySchema & Partial<HasVersionSchema>

export type ActiveProjectSchema = {
  project: ProjectSchema
  /** Electron only - path where the file backing this project is located. */
  filePath: string
  /** Electron only - marks unsaved edits. Web saves automatically. */
  isDirty: boolean
}
