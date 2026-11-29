import type { OptionalComputedAssemblyAccessorSchema } from '../../schemas/accessors'
import type { ComputedAssemblySchema } from '../../schemas/subProject'
import { OptionalAssemblyLimitsAccessor } from './OptionalAssemblyLimitsAccessor'
import { OptionalComputedComponentAccessor } from './OptionalComputedComponentAccessor'
import { OptionalComputedHoleAccessor } from './OptionalComputedHoleAccessor'
import { OptionalComputedStitchLineAccessor } from './OptionalComputedStitchLineAccessor'

export class OptionalComputedAssemblyAccessor implements OptionalComputedAssemblyAccessorSchema {
  readonly component: OptionalComputedComponentAccessor
  readonly hole: OptionalComputedHoleAccessor
  readonly stitchLine: OptionalComputedStitchLineAccessor
  readonly limits: OptionalAssemblyLimitsAccessor

  constructor(root: ComputedAssemblySchema) {
    this.component = new OptionalComputedComponentAccessor(root)
    this.hole = new OptionalComputedHoleAccessor(root)
    this.stitchLine = new OptionalComputedStitchLineAccessor(root)
    this.limits = new OptionalAssemblyLimitsAccessor(root.limits)
  }
}
