import type { OptionalAccessorSchema, PocketItemAccessorSchema } from '../../schemas/accessors'
import type { PocketItemSchema } from '../../schemas/pocketItem'
import type { AssemblySchema } from '../../schemas/subProject'
import { has } from '../has'

export class OptionalPocketItemAccessor implements OptionalAccessorSchema<PocketItemAccessorSchema> {
  private readonly allPocketItems: PocketItemSchema[]

  constructor(private readonly root: AssemblySchema) {
    this.allPocketItems = Object.values(root.pocketItems)
    this.names = this.names.bind(this)
    this.byId = this.byId.bind(this)
  }

  names(): Set<string> {
    return new Set(this.allPocketItems.map((item) => item.name))
  }

  byId(id: string): PocketItemSchema | undefined {
    return has(this.root.pocketItems, id) ? this.root.pocketItems[id] : undefined
  }

  pocketItems(): readonly PocketItemSchema[] {
    return this.allPocketItems
  }
}
