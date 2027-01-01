import type { HasIdSchema, HasRootSchema, HasTypeSchema } from './common'
import type { ComputedComponentSchema } from './computedComponents'
import type { ComputedHoleSchema } from './computedHoles'
import type { ComputedStitchLineSchema } from './computedStitchlines'
import type { RectSchema } from './geometry'
import type { AssemblyLimitsSchema } from './limits'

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

export type HasAssemblyLimitsSchema = {
  limits: AssemblyLimitsSchema
}

export type ComputedAssemblyGeometrySchema = HasIdSchema &
  HasRootSchema &
  HasComponentsSchema &
  HasHolesSchema &
  HasStitchLinesSchema &
  HasViewBoxSchema

export type ComputedAssemblySchema = HasTypeSchema<'computed-assembly'> &
  ComputedAssemblyGeometrySchema &
  HasAssemblyLimitsSchema

export type ComputedSubProjectSchema = ComputedAssemblySchema
