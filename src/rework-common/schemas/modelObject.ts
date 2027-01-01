import type { BindingSchema } from './bindings'
import type { ComponentSchema } from './components'
import type { HoleSchema } from './hole'
import type { PocketItemSchema } from './pocketItem'
import type { PocketOpeningSchema } from './pocketOpenings'
import type { StitchLineSchema } from './stitching'
import type { StitchLineVisualsSchema } from './stitchingVisuals'

export type ModelObjectSchema =
  | ComponentSchema
  | StitchLineSchema
  | HoleSchema
  | PocketOpeningSchema
  | PocketItemSchema
  | StitchLineVisualsSchema

export type ModelObjectTypeSchema = ModelObjectSchema['type']

export type AssemblyItemSchema = ModelObjectSchema | BindingSchema
