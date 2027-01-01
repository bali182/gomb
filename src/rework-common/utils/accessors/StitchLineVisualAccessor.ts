import type { StitchLineVisualsSchema } from '../../schemas/stitchingVisuals'
import type {
  AccessorOwnerSchema,
  OptionalAccessorSchema,
  StitchLineVisualAccessorSchema,
} from '../../schemas/subProjectAccessors'
import { BaseStrictAccessor } from './BaseStrictAccessor'

export class StitchLineVisualAccessor extends BaseStrictAccessor implements StitchLineVisualAccessorSchema {
  constructor(
    private readonly optional: OptionalAccessorSchema<StitchLineVisualAccessorSchema>,
    owner: AccessorOwnerSchema,
  ) {
    super(owner)
    this.names = this.names.bind(this)
    this.byId = this.byId.bind(this)
    this.stitchLineVisuals = this.stitchLineVisuals.bind(this)
  }

  names(): Set<string> {
    return this.optional.names()
  }

  byId(id: string): StitchLineVisualsSchema {
    return this.requireResult(this.optional.byId(id), 'stitch line visual')
  }

  stitchLineVisuals(): readonly StitchLineVisualsSchema[] {
    return this.optional.stitchLineVisuals()
  }
}
