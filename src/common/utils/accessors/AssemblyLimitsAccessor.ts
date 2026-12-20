import type { AccessorOwnerSchema, AssemblyLimitsAccessorSchema, OptionalAccessorSchema } from '../../schemas/accessors'
import type {
  ComponentLimitsSchema,
  HoleLimitsSchema,
  PocketItemLimitsSchema,
  StitchLineLimitsSchema,
} from '../../schemas/limits'
import { BaseStrictAccessor } from './BaseStrictAccessor'

export class AssemblyLimitsAccessor extends BaseStrictAccessor implements AssemblyLimitsAccessorSchema {
  constructor(
    private readonly optional: OptionalAccessorSchema<AssemblyLimitsAccessorSchema>,
    owner: AccessorOwnerSchema,
  ) {
    super(owner)
    this.pocketItem = this.pocketItem.bind(this)
    this.component = this.component.bind(this)
    this.hole = this.hole.bind(this)
    this.stitchLine = this.stitchLine.bind(this)
  }

  pocketItem(id: string): PocketItemLimitsSchema {
    return this.requireResult(this.optional.pocketItem(id), 'pocket item limits')
  }

  component(id: string): ComponentLimitsSchema {
    return this.requireResult(this.optional.component(id), 'component limits')
  }

  hole(id: string): HoleLimitsSchema {
    return this.requireResult(this.optional.hole(id), 'hole limits')
  }

  stitchLine(id: string): StitchLineLimitsSchema {
    return this.requireResult(this.optional.stitchLine(id), 'stitch line limits')
  }
}
