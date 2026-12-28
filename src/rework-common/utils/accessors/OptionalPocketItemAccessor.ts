import type { PocketItemSchema } from '../../schemas/pocketItem'
import type { OptionalAccessorSchema, PocketItemAccessorSchema } from '../../schemas/subProjectAccessors'
import type { AssemblySchema } from '../../schemas/subProjects'
import { has } from '../has'

export class OptionalPocketItemAccessor implements OptionalAccessorSchema<PocketItemAccessorSchema> {
  private readonly allPocketItems: PocketItemSchema[]

  constructor(private readonly assembly: AssemblySchema) {
    this.allPocketItems = Object.values(assembly.pocketItems)
    this.names = this.names.bind(this)
    this.byId = this.byId.bind(this)
    this.pocketItems = this.pocketItems.bind(this)
  }

  names(): Set<string> {
    return new Set(this.allPocketItems.map((item) => item.name))
  }

  byId(id: string): PocketItemSchema | undefined {
    return has(this.assembly.pocketItems, id) ? this.assembly.pocketItems[id] : undefined
  }

  pocketItems(): readonly PocketItemSchema[] {
    return this.allPocketItems
  }
}
