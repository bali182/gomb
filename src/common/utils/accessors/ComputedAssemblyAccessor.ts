import type { AccessorOwnerSchema, ComputedAssemblyAccessorSchema } from '../../schemas/accessors'
import type { ComputedAssemblySchema } from '../../schemas/subProject'
import { AssemblyLimitsAccessor } from './AssemblyLimitsAccessor'
import { ComputedComponentAccessor } from './ComputedComponentAccessor'
import { ComputedHoleAccessor } from './ComputedHoleAccessor'
import { ComputedStitchLineAccessor } from './ComputedStitchLineAccessor'
import { OptionalComputedAssemblyAccessor } from './OptionalComputedAssemblyAccessor'

export class ComputedAssemblyAccessor implements ComputedAssemblyAccessorSchema {
  readonly optional: OptionalComputedAssemblyAccessor
  readonly component: ComputedComponentAccessor
  readonly hole: ComputedHoleAccessor
  readonly stitchLine: ComputedStitchLineAccessor
  readonly limits: AssemblyLimitsAccessor

  constructor(public readonly root: ComputedAssemblySchema) {
    const owner: AccessorOwnerSchema = { type: 'computed assembly', id: root.id }
    this.optional = new OptionalComputedAssemblyAccessor(root)
    this.component = new ComputedComponentAccessor(this.optional.component, owner)
    this.hole = new ComputedHoleAccessor(this.optional.hole, owner)
    this.stitchLine = new ComputedStitchLineAccessor(this.optional.stitchLine, owner)
    this.limits = new AssemblyLimitsAccessor(this.optional.limits, owner)
  }
}
