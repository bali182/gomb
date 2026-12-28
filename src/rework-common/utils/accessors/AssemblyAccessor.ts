import type { AccessorOwnerSchema, AssemblyAccessorSchema } from '../../schemas/subProjectAccessors'
import type { AssemblySchema } from '../../schemas/subProjects'
import { BindingAccessor } from './BindingAccessor'
import { ComponentAccessor } from './ComponentAccessor'
import { HoleAccessor } from './HoleAccessor'
import { OptionalAssemblyAccessor } from './OptionalAssemblyAccessor'
import { PocketItemAccessor } from './PocketItemAccessor'
import { PocketOpeningAccessor } from './PocketOpeningAccessor'
import { StitchLineAccessor } from './StitchLineAccessor'
import { StitchLineVisualAccessor } from './StitchLineVisualAccessor'

export class AssemblyAccessor implements AssemblyAccessorSchema {
  readonly binding: BindingAccessor
  readonly pocketItem: PocketItemAccessor
  readonly pocketOpening: PocketOpeningAccessor
  readonly optional: OptionalAssemblyAccessor
  readonly component: ComponentAccessor
  readonly hole: HoleAccessor
  readonly stitchLine: StitchLineAccessor
  readonly stitchLineVisual: StitchLineVisualAccessor

  constructor(public readonly root: AssemblySchema) {
    const owner: AccessorOwnerSchema = { type: 'assembly', id: root.id }
    this.optional = new OptionalAssemblyAccessor(root)
    this.binding = new BindingAccessor(this.optional.binding, owner)
    this.pocketItem = new PocketItemAccessor(this.optional.pocketItem, owner)
    this.pocketOpening = new PocketOpeningAccessor(this.optional.pocketOpening, owner)
    this.component = new ComponentAccessor(this.optional.component, owner)
    this.hole = new HoleAccessor(this.optional.hole, owner)
    this.stitchLine = new StitchLineAccessor(this.optional.stitchLine, owner)
    this.stitchLineVisual = new StitchLineVisualAccessor(this.optional.stitchLineVisual, owner)
  }
}
