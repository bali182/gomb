import type { StitchLineVisualsSchema } from '../../schemas/stitchingVisuals'
import type { OptionalAccessorSchema, StitchLineVisualAccessorSchema } from '../../schemas/subProjectAccessors'
import type { AssemblySchema } from '../../schemas/subProjects'
import { has } from '../has'

export class OptionalStitchLineVisualAccessor implements OptionalAccessorSchema<StitchLineVisualAccessorSchema> {
  private readonly allStitchLineVisuals: StitchLineVisualsSchema[]

  constructor(private readonly assembly: AssemblySchema) {
    this.allStitchLineVisuals = Object.values(assembly.stitchLineVisuals)
    this.names = this.names.bind(this)
    this.byId = this.byId.bind(this)
    this.stitchLineVisuals = this.stitchLineVisuals.bind(this)
  }

  names(): Set<string> {
    return new Set(this.allStitchLineVisuals.map((visuals) => visuals.name))
  }

  byId(id: string): StitchLineVisualsSchema | undefined {
    return has(this.assembly.stitchLineVisuals, id) ? this.assembly.stitchLineVisuals[id] : undefined
  }

  stitchLineVisuals(): readonly StitchLineVisualsSchema[] {
    return this.allStitchLineVisuals
  }
}
