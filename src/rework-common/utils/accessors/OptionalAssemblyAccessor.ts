import type { OptionalAssemblyAccessorSchema } from '../../schemas/subProjectAccessors'
import type { AssemblySchema } from '../../schemas/subProjects'
import { OptionalBindingAccessor } from './OptionalBindingAccessor'
import { OptionalComponentAccessor } from './OptionalComponentAccessor'
import { OptionalHoleAccessor } from './OptionalHoleAccessor'
import { OptionalPocketItemAccessor } from './OptionalPocketItemAccessor'
import { OptionalPocketOpeningAccessor } from './OptionalPocketOpeningAccessor'
import { OptionalStitchLineAccessor } from './OptionalStitchLineAccessor'
import { OptionalStitchLineVisualAccessor } from './OptionalStitchLineVisualAccessor'

export class OptionalAssemblyAccessor implements OptionalAssemblyAccessorSchema {
  readonly binding: OptionalBindingAccessor
  readonly pocketItem: OptionalPocketItemAccessor
  readonly pocketOpening: OptionalPocketOpeningAccessor
  readonly component: OptionalComponentAccessor
  readonly stitchLine: OptionalStitchLineAccessor
  readonly stitchLineVisual: OptionalStitchLineVisualAccessor
  readonly hole: OptionalHoleAccessor

  constructor(assembly: AssemblySchema) {
    this.pocketItem = new OptionalPocketItemAccessor(assembly)
    this.pocketOpening = new OptionalPocketOpeningAccessor(assembly)
    this.component = new OptionalComponentAccessor(assembly)
    this.hole = new OptionalHoleAccessor(assembly)
    this.stitchLine = new OptionalStitchLineAccessor(assembly, this.hole, this.component)
    this.stitchLineVisual = new OptionalStitchLineVisualAccessor(assembly)
    this.binding = new OptionalBindingAccessor(
      assembly,
      this.component,
      this.hole,
      this.stitchLine,
      this.pocketItem,
      this.pocketOpening,
    )
  }
}
