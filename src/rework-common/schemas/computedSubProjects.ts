import type { HasIdSchema, HasRootSchema, HasTypeSchema } from './common'
import type { ComputedComponentSchema } from './computedComponents'
import type { ComputedHoleSchema } from './computedHoles'
import type { ComputedStitchLineSchema } from './computedStitchlines'
import type { RectSchema } from './geometry'

export type HasComponentsSchema = {
  components: Record<string, ComputedComponentSchema>
}

export type HasHolesSchema = {
  holes: Record<string, ComputedHoleSchema>
}

export type HasStitchLinesSchema = {
  stitchLines: Record<string, ComputedStitchLineSchema>
}

export type HasViewBoxSchema = {
  viewBox: RectSchema
}

export type ComputedAssemblyGeometrySchema = HasIdSchema &
  HasRootSchema &
  HasComponentsSchema &
  HasHolesSchema &
  HasStitchLinesSchema &
  HasViewBoxSchema

// TODO limits
export type ComputedAssemblySchema = HasTypeSchema<'computed-assembly'> & ComputedAssemblyGeometrySchema

export type ComputedSubProjectSchema = ComputedAssemblySchema
