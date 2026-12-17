export type ComponentTreeIdFactorySchema = {
  root(): string
  component(componentId: string): string
  hole(holeId: string): string
  stitchLine(stitchLineId: string): string
  pocketItemReference(pocketId: string, itemId: string): string
}

export type PocketItemTreeIdFactorySchema = {
  root(): string
  pocketItem(itemId: string): string
}

export type PocketOpeningTreeIdFactorySchema = {
  root(): string
  pocketOpening(openingId: string): string
}

export type BindingTreeIdFactorySchema = {
  root(): string
  binding(bindingId: string): string
}

export type TreeIdFactorySchema = {
  components: ComponentTreeIdFactorySchema
  pocketItems: PocketItemTreeIdFactorySchema
  pocketOpenings: PocketOpeningTreeIdFactorySchema
  bindings: BindingTreeIdFactorySchema
}
