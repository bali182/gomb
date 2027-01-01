import type { PocketOpeningSchema } from '../../schemas/pocketOpenings'
import type {
  AccessorOwnerSchema,
  OptionalAccessorSchema,
  PocketOpeningAccessorSchema,
} from '../../schemas/subProjectAccessors'
import { BaseStrictAccessor } from './BaseStrictAccessor'

export class PocketOpeningAccessor extends BaseStrictAccessor implements PocketOpeningAccessorSchema {
  constructor(
    private readonly optional: OptionalAccessorSchema<PocketOpeningAccessorSchema>,
    owner: AccessorOwnerSchema,
  ) {
    super(owner)
    this.names = this.names.bind(this)
    this.byId = this.byId.bind(this)
    this.defaultOpening = this.defaultOpening.bind(this)
    this.pocketOpenings = this.pocketOpenings.bind(this)
  }

  names(): Set<string> {
    return this.optional.names()
  }

  byId(id: string): PocketOpeningSchema {
    return this.requireResult(this.optional.byId(id), 'pocket opening')
  }

  defaultOpening(): PocketOpeningSchema {
    return this.requireResult(this.optional.defaultOpening(), 'default pocket opening')
  }

  pocketOpenings(): readonly PocketOpeningSchema[] {
    return this.optional.pocketOpenings()
  }
}
