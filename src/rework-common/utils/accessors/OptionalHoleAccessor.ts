import type { HoleSchema } from '../../schemas/hole'
import type { HoleAccessorSchema, OptionalAccessorSchema } from '../../schemas/subProjectAccessors'
import type { AssemblySchema } from '../../schemas/subProjects'
import { has } from '../has'

export class OptionalHoleAccessor implements OptionalAccessorSchema<HoleAccessorSchema> {
  private readonly allHoles: HoleSchema[]

  constructor(private readonly assembly: AssemblySchema) {
    this.allHoles = Object.values(assembly.holes)
    this.names = this.names.bind(this)
    this.byId = this.byId.bind(this)
  }

  names(): Set<string> {
    return new Set(this.allHoles.map((hole) => hole.name))
  }

  byId(id: string): HoleSchema | undefined {
    return has(this.assembly.holes, id) ? this.assembly.holes[id] : undefined
  }
}
