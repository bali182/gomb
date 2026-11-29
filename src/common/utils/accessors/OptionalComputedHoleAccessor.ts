import type { ComputedHoleAccessorSchema, OptionalAccessorSchema } from '../../schemas/accessors'
import type { ComputedHoleSchema } from '../../schemas/computed'
import type { ComputedAssemblySchema } from '../../schemas/subProject'

export class OptionalComputedHoleAccessor implements OptionalAccessorSchema<ComputedHoleAccessorSchema> {
  constructor(private readonly root: ComputedAssemblySchema) {
    this.byId = this.byId.bind(this)
  }

  byId(id: string): ComputedHoleSchema | undefined {
    return this.root.holes[id]
  }
}
