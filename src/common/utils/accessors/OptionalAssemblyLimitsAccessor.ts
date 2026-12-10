import type { AssemblyLimitsAccessorSchema, OptionalAccessorSchema } from '../../schemas/accessors'
import type {
  AssemblyLimitsSchema,
  ComponentLimitsSchema,
  HoleLimitsSchema,
  PocketItemLimitsSchema,
  StitchLineLimitsSchema,
} from '../../schemas/limits'

export class OptionalAssemblyLimitsAccessor implements OptionalAccessorSchema<AssemblyLimitsAccessorSchema> {
  constructor(private readonly limits: AssemblyLimitsSchema) {
    this.pocketItem = this.pocketItem.bind(this)
    this.component = this.component.bind(this)
    this.hole = this.hole.bind(this)
    this.stitchLine = this.stitchLine.bind(this)
  }

  pocketItem(id: string): PocketItemLimitsSchema | undefined {
    return this.limits.pocketItems[id]
  }

  component(id: string): ComponentLimitsSchema | undefined {
    return this.limits.components[id]
  }

  hole(id: string): HoleLimitsSchema | undefined {
    return this.limits.holes[id]
  }

  stitchLine(id: string): StitchLineLimitsSchema | undefined {
    return this.limits.stitchLines[id]
  }
}
