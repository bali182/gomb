import type { HoleSchema } from '../../schemas/hole'
import type { AccessorOwnerSchema, HoleAccessorSchema, OptionalAccessorSchema } from '../../schemas/subProjectAccessors'
import { BaseStrictAccessor } from './BaseStrictAccessor'

export class HoleAccessor extends BaseStrictAccessor implements HoleAccessorSchema {
  constructor(
    private readonly optional: OptionalAccessorSchema<HoleAccessorSchema>,
    owner: AccessorOwnerSchema,
  ) {
    super(owner)
    this.names = this.names.bind(this)
    this.byId = this.byId.bind(this)
  }

  names(): Set<string> {
    return this.optional.names()
  }

  byId(id: string): HoleSchema {
    return this.requireResult(this.optional.byId(id), 'hole')
  }
}
