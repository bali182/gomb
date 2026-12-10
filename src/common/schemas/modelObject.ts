import type { ComponentSchema } from './components'
import type { HoleSchema } from './hole'
import type { PocketItemSchema } from './pocketItem'
import type { PocketOpeningSchema } from './pocketOpening'
import type { StitchLineSchema } from './stitching'

export type ModelObjectSchema = ComponentSchema | StitchLineSchema | HoleSchema | PocketOpeningSchema | PocketItemSchema

export type ModelObjectTypeSchema = ModelObjectSchema['type']
