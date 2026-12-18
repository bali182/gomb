import type { BindingSchema } from './bindings'
import type { ComponentSchema } from './components'
import type { PocketOpeningSchema } from './pocketOpening'
import type {
  BindingSelectionIdSchema,
  ComponentSelectionIdSchema,
  HoleSelectionIdSchema,
  PocketItemReferenceSelectionIdSchema,
  PocketItemSelectionIdSchema,
  PocketOpeningSelectionIdSchema,
  StitchLineSelectionIdSchema,
} from './selectionId'
import type { StitchLineSchema } from './stitching'

export type ComponentTreeIdFactorySchema = {
  root(): string
  component(component: ComponentSchema): ComponentSelectionIdSchema
  hole(holeId: string): HoleSelectionIdSchema
  stitchLine(stitchLine: StitchLineSchema): StitchLineSelectionIdSchema
  pocketItemReference(pocketId: string, itemId: string): PocketItemReferenceSelectionIdSchema
}

export type PocketItemTreeIdFactorySchema = {
  root(): string
  pocketItem(itemId: string): PocketItemSelectionIdSchema
}

export type PocketOpeningTreeIdFactorySchema = {
  root(): string
  pocketOpening(opening: PocketOpeningSchema): PocketOpeningSelectionIdSchema
}

export type BindingTreeIdFactorySchema = {
  root(): string
  binding(binding: BindingSchema): BindingSelectionIdSchema
}

export type TreeIdFactorySchema = {
  components: ComponentTreeIdFactorySchema
  pocketItems: PocketItemTreeIdFactorySchema
  pocketOpenings: PocketOpeningTreeIdFactorySchema
  bindings: BindingTreeIdFactorySchema
}
