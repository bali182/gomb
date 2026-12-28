import type { PocketOpeningSchema } from '../../schemas/pocketOpenings'
import type { OptionalAccessorSchema, PocketOpeningAccessorSchema } from '../../schemas/subProjectAccessors'
import type { AssemblySchema } from '../../schemas/subProjects'
import { has } from '../has'

export class OptionalPocketOpeningAccessor implements OptionalAccessorSchema<PocketOpeningAccessorSchema> {
  private readonly allPocketOpenings: PocketOpeningSchema[]

  constructor(private readonly assembly: AssemblySchema) {
    this.allPocketOpenings = Object.values(assembly.pocketOpenings)
    this.names = this.names.bind(this)
    this.byId = this.byId.bind(this)
    this.defaultOpening = this.defaultOpening.bind(this)
    this.pocketOpenings = this.pocketOpenings.bind(this)
  }

  names(): Set<string> {
    return new Set(this.allPocketOpenings.map((opening) => opening.name))
  }

  byId(id: string): PocketOpeningSchema | undefined {
    return has(this.assembly.pocketOpenings, id) ? this.assembly.pocketOpenings[id] : undefined
  }

  defaultOpening(): PocketOpeningSchema | undefined {
    return this.byId(this.assembly.defaultPocketOpening)
  }

  pocketOpenings(): readonly PocketOpeningSchema[] {
    return this.allPocketOpenings
  }
}
