import type { BindingSchema } from './bindings'
import { HasId, HasTypeSchema } from './common'
import type { ComponentSchema } from './components'
import type { ComputedComponentSchema, ComputedHoleSchema, ComputedStitchLineSchema } from './computed'
import type { RectSchema } from './geometry'
import type { HoleSchema } from './hole'
import type { SubProjectLimitsSchema } from './limits'
import type { ModelObjectSchema } from './modelObject'
import type { PocketOpeningSchema } from './pocketOpening'
import type { StitchLineSchema } from './stitching'

export type SubProjectItemSchema = ModelObjectSchema | BindingSchema

export type AssemblySchema = HasId &
  HasTypeSchema<'assembly'> & {
    root: string
    defaultPocketOpening: string
    bindings: Record<string, BindingSchema>
    components: Record<string, ComponentSchema>
    pocketOpenings: Record<string, PocketOpeningSchema>
    holes: HoleSchema[]
    stitchLines: StitchLineSchema[]
  }

export type PatternSchema = HasId &
  HasTypeSchema<'pattern'> & {
    /** TODO */
  }

// Assembly is the current subproject, the new subproject will be a discriminated type.
export type NewSubProjectSchema = AssemblySchema | PatternSchema

export type SubProjectSchema = {
  id: string
  root: string
  defaultPocketOpening: string
  bindings: Record<string, BindingSchema>
  components: Record<string, ComponentSchema>
  pocketOpenings: Record<string, PocketOpeningSchema>
  holes: HoleSchema[]
  stitchLines: StitchLineSchema[]
}

export type ComputedSubProjectGeometrySchema = {
  id: string
  root: string
  components: Record<string, ComputedComponentSchema>
  holes: Record<string, ComputedHoleSchema>
  stitchLines: Record<string, ComputedStitchLineSchema>
  viewBox: RectSchema
}

export type ComputedSubProjectSchema = ComputedSubProjectGeometrySchema & {
  limits: SubProjectLimitsSchema
}
