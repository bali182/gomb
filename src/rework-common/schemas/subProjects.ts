import type { BindingSchema } from './bindings'
import type { HasIdSchema, HasRootSchema, HasTypeSchema } from './common'
import type { ComponentSchema } from './components'
import type { HoleSchema } from './hole'
import type { PocketItemSchema } from './pocketItem'
import type { PocketOpeningSchema } from './pocketOpenings'
import type { StitchLineSchema } from './stitching'
import { StitchLineVisualsSchema } from './stitchingVisuals'

export type AssemblySchema = HasIdSchema &
  HasTypeSchema<'assembly'> &
  HasRootSchema & {
    defaultPocketOpening: string
    bindings: Record<string, BindingSchema>
    components: Record<string, ComponentSchema>
    pocketItems: Record<string, PocketItemSchema>
    pocketOpenings: Record<string, PocketOpeningSchema>
    holes: Record<string, HoleSchema>
    stitchLines: Record<string, StitchLineSchema>
    stitchLineVisuals: Record<string, StitchLineVisualsSchema>
  }

export type SubProjectSchema = AssemblySchema // | PatternSchema
