import type { OptionalAssemblyAccessorSchema } from '../../schemas/accessors'
import type { AssemblySchema } from '../../schemas/subProject'
import { OptionalBindingAccessor } from './OptionalBindingAccessor'
import { OptionalComponentAccessor } from './OptionalComponentAccessor'
import { OptionalHoleAccessor } from './OptionalHoleAccessor'
import { OptionalPocketItemAccessor } from './OptionalPocketItemAccessor'
import { OptionalPocketOpeningAccessor } from './OptionalPocketOpeningAccessor'
import { OptionalStitchLineAccessor } from './OptionalStitchLineAccessor'

export class OptionalAssemblyAccessor implements OptionalAssemblyAccessorSchema {
  readonly binding: OptionalBindingAccessor
  readonly pocketItem: OptionalPocketItemAccessor
  readonly pocketOpening: OptionalPocketOpeningAccessor
  readonly component: OptionalComponentAccessor
  readonly hole: OptionalHoleAccessor
  readonly stitchLine: OptionalStitchLineAccessor

  constructor(root: AssemblySchema) {
    this.pocketItem = new OptionalPocketItemAccessor(root)
    this.pocketOpening = new OptionalPocketOpeningAccessor(root)
    this.component = new OptionalComponentAccessor(root)
    this.hole = new OptionalHoleAccessor(root)
    this.stitchLine = new OptionalStitchLineAccessor(root, this.hole, this.component)
    this.binding = new OptionalBindingAccessor(
      root,
      this.component,
      this.hole,
      this.stitchLine,
      this.pocketItem,
      this.pocketOpening,
    )
  }
}
