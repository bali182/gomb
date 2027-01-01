import type { PocketItemSchema } from '../../schemas/pocketItem'
import type {
  AccessorOwnerSchema,
  OptionalAccessorSchema,
  PocketItemAccessorSchema,
} from '../../schemas/subProjectAccessors'
import { BaseStrictAccessor } from './BaseStrictAccessor'

export class PocketItemAccessor extends BaseStrictAccessor implements PocketItemAccessorSchema {
  constructor(
    private readonly optional: OptionalAccessorSchema<PocketItemAccessorSchema>,
    owner: AccessorOwnerSchema,
  ) {
    super(owner)
    this.names = this.names.bind(this)
    this.byId = this.byId.bind(this)
    this.pocketItems = this.pocketItems.bind(this)
  }

  names(): Set<string> {
    return this.optional.names()
  }

  byId(id: string): PocketItemSchema {
    return this.requireResult(this.optional.byId(id), 'pocket item')
  }

  pocketItems(): readonly PocketItemSchema[] {
    return this.optional.pocketItems()
  }
}
