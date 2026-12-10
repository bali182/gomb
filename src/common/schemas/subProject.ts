import type { BindingSchema } from './bindings'
import { HasIdSchema, HasTypeSchema } from './common'
import type { ComponentSchema } from './components'
import type { ComputedComponentSchema, ComputedHoleSchema, ComputedStitchLineSchema } from './computed'
import type { RectSchema } from './geometry'
import type { HoleSchema } from './hole'
import type { AssemblyLimitsSchema } from './limits'
import type { ModelObjectSchema } from './modelObject'
import type { PocketItemSchema } from './pocketItem'
import type { PocketOpeningSchema } from './pocketOpening'
import type { StitchLineSchema } from './stitching'

export type AssemblyItemSchema = ModelObjectSchema | BindingSchema

export type AssemblySchema = HasIdSchema &
  HasTypeSchema<'assembly'> & {
    root: string
    defaultPocketOpening: string
    bindings: Record<string, BindingSchema>
    components: Record<string, ComponentSchema>
    pocketItems: Record<string, PocketItemSchema>
    pocketOpenings: Record<string, PocketOpeningSchema>
    holes: HoleSchema[]
    stitchLines: StitchLineSchema[]
  }

export type PatternSchema = HasIdSchema & HasTypeSchema<'pattern'>

export type SubProjectSchema = AssemblySchema // | PatternSchema

export type ComputedAssemblyGeometrySchema = HasTypeSchema<'computed-assembly'> & {
  id: string
  root: string
  components: Record<string, ComputedComponentSchema>
  holes: Record<string, ComputedHoleSchema>
  stitchLines: Record<string, ComputedStitchLineSchema>
  viewBox: RectSchema
}

export type ComputedAssemblySchema = ComputedAssemblyGeometrySchema & {
  limits: AssemblyLimitsSchema
}

export type ComputedPatternSchema = HasIdSchema & HasTypeSchema<'computed-pattern'>

export type ComputedSubProjectSchema = ComputedAssemblySchema // | ComputedPatternSchema
