import type { TranslationSchema } from '../translations/translationSchema'
import type { BindingPropertyEditSchema } from './bindingEditing'
import { BindingSchema } from './bindings'
import { FlipAxisSchema, HasColorSchema, HasCornerRadiusSchema, HasStretchSchema, OrientationSchema } from './common'
import { ComponentSchema } from './components'
import { BindingFieldInputSchema, ModelObjectFactorySchema, ReadonlyModelObjectFactorySchema } from './factory'
import { HoleSchema } from './hole'
import { IdGeneratorSchema, NameGeneratorSchema } from './idGenerator'
import { ModelObjectSchema } from './modelObject'
import type { PocketItemSchema } from './pocketItem'
import type { PocketItemTemplateSchema } from './pocketItemTemplate'
import { PocketOpeningSchema } from './pocketOpening'
import { ProjectSchema } from './project'
import { GlobalSettingsSchema } from './settings'
import { StitchLineSchema } from './stitching'
import { AssemblySchema } from './subProject'

export type AssemblyOperationResultSchema = {
  assembly: AssemblySchema
}

export type AssemblyOperationSchema<P, R extends AssemblyOperationResultSchema> = (
  base: BaseAssemblyOperationParamsSchema,
  params: P,
) => R

export type BaseAssemblyOperationParamsSchema = {
  project: ProjectSchema
  assembly: AssemblySchema
  settings: GlobalSettingsSchema
  t: TranslationSchema
  id: IdGeneratorSchema
  name: NameGeneratorSchema
  factory: ModelObjectFactorySchema
  readonlyFactory: ReadonlyModelObjectFactorySchema
}

export type ComponentInsertionPositionSchema = 'start' | 'end' | number

export type AddComponentParamsSchema = {
  type: ComponentSchema['type']
  color?: string
  parentId: string
  position: ComponentInsertionPositionSchema
}

export type AddComponentOperationResultSchema = AssemblyOperationResultSchema & {
  componentId: string | undefined
}

export type CreateComponentsFnParamsSchema = {
  factory: ModelObjectFactorySchema
  forbiddenIds: Set<string>
  forbiddenNames: Set<string>
}

export type AddComponentsParamsSchema = {
  /**
   * Produce all components using the model object factory.
   * It's the responsibility of the provider of this function to keep track of names (pass in names/ids to factory functions).
   */
  createComponents: (params: CreateComponentsFnParamsSchema) => ComponentSchema[]
  parentId: string
  position: ComponentInsertionPositionSchema
}

export type AddComponentsOperationResultSchema = AssemblyOperationResultSchema & {
  componentIds: readonly string[]
}

export type AddBindingParamsSchema = {
  type: BindingSchema['type']
  field: BindingFieldInputSchema
}

export type AddBindingOperationResultSchema = AssemblyOperationResultSchema & {
  bindingId: string | undefined
  bindingFieldId: string | undefined
}

export type AddBindingWithFieldsParamsSchema = {
  type: BindingSchema['type']
  fields: BindingFieldInputSchema[]
}

export type AddBindingsParamsSchema = {
  bindings: AddBindingWithFieldsParamsSchema[]
}

export type AddBindingsOperationResultSchema = AssemblyOperationResultSchema & {
  bindingIds: readonly string[]
  bindingFieldIds: readonly string[]
}

export type EditBindingsParamsSchema = {
  edits: BindingPropertyEditSchema[]
}

export type EditBindingsOperationResultSchema = AssemblyOperationResultSchema

export type AddBindingFieldsParamsSchema = {
  bindingId: string
  fields: BindingFieldInputSchema[]
}

export type AddBindingFieldsOperationResultSchema = AssemblyOperationResultSchema & {
  bindingId: string | undefined
  bindingFieldIds: readonly string[]
}

export type AddHoleParamsSchema = {
  targetId: string
}

export type AddHoleOperationResultSchema = AssemblyOperationResultSchema & {
  holeId: string | undefined
}

export type AddPocketItemParamsSchema = HasColorSchema & {
  template: PocketItemTemplateSchema
  orientation: OrientationSchema
}

export type AddPocketItemOperationResultSchema = AssemblyOperationResultSchema & {
  pocketItemId: string | undefined
}

export type AddPocketOpeningParamsSchema = {
  type: PocketOpeningSchema['type']
}

export type AddPocketOpeningOperationResultSchema = AssemblyOperationResultSchema & {
  pocketOpeningId: string | undefined
}

export type AttachPocketOpeningParamsSchema = {
  openingId: string
  componentId: string
}

export type AttachPocketOpeningOperationResultSchema = AssemblyOperationResultSchema & {
  pocketOpeningId: string | undefined
  componentIds: readonly string[]
}

export type AddStitchLineToHoleParamsSchema = {
  targetType: 'hole'
  targetId: string
}

export type AddStitchLineToComponentParamsSchema = {
  targetType: 'component'
  targetId: string
  type: StitchLineSchema['type']
}

export type AddStitchLineParamsSchema = AddStitchLineToHoleParamsSchema | AddStitchLineToComponentParamsSchema

export type AddStitchLineOperationResultSchema = AssemblyOperationResultSchema & {
  stitchLineId: string | undefined
}

export type CloneActionSchema = 'original' | 'clone' | 'skip'
export type CloneSectionKey = 'children' | 'holes' | 'stitchLines' | 'pocketItems' | 'pocketOpenings' | 'bindings'

export type CloneRelatedModelSchema = {
  action: CloneActionSchema
}

export type CloneComponentParamsSchema = {
  rootId: string
  children: Record<string, CloneRelatedModelSchema>
  holes: Record<string, CloneRelatedModelSchema>
  stitchLines: Record<string, CloneRelatedModelSchema>
  pocketOpenings: Record<string, CloneRelatedModelSchema>
  pocketItems: Record<string, CloneRelatedModelSchema>
  bindings: Record<string, CloneRelatedModelSchema>
}

export type CloneComponentOperationResultSchema = AssemblyOperationResultSchema

export type CloneHoleParamsSchema = {
  id: string
}

export type CloneHoleOperationResultSchema = AssemblyOperationResultSchema & {
  holeId: string | undefined
}

export type CloneStitchLineParamsSchema = {
  id: string
}

export type CloneStitchLineOperationResultSchema = AssemblyOperationResultSchema & {
  stitchLineId: string | undefined
}

export type ClonePocketItemParamsSchema = {
  id: string
}

export type ClonePocketItemOperationResultSchema = AssemblyOperationResultSchema & {
  pocketItemId: string | undefined
}

export type RotatePocketItemParamsSchema = {
  id: string
}

export type RotatePocketItemOperationResultSchema = AssemblyOperationResultSchema & {
  pocketItemId: string | undefined
}

export type ClonePocketOpeningParamsSchema = {
  id: string
}

export type ClonePocketOpeningOperationResultSchema = AssemblyOperationResultSchema & {
  pocketOpeningId: string | undefined
}

export type DeleteComponentParamsSchema = {
  id: string
}

export type DeleteComponentOperationResultSchema = AssemblyOperationResultSchema & {
  componentIds: readonly string[]
}

export type DeleteHoleParamsSchema = {
  id: string
}

export type DeleteHoleOperationResultSchema = AssemblyOperationResultSchema & {
  holeId: string | undefined
}

export type DeleteStitchLineParamsSchema = {
  id: string
}

export type DeleteStitchLineOperationResultSchema = AssemblyOperationResultSchema & {
  stitchLineId: string | undefined
}

export type DeletePocketItemParamsSchema = {
  id: string
}

export type DeletePocketItemOperationResultSchema = AssemblyOperationResultSchema & {
  pocketItemId: string | undefined
  componentIds: readonly string[]
}

export type DeletePocketOpeningParamsSchema = {
  id: string
}

export type DeletePocketOpeningOperationResultSchema = AssemblyOperationResultSchema & {
  pocketOpeningId: string | undefined
  componentIds: readonly string[]
}

export type DeleteBindingParamsSchema = {
  id: string
}

export type DeleteBindingOperationResultSchema = AssemblyOperationResultSchema & {
  bindingId: string | undefined
  bindingFieldIds: readonly string[]
}

export type DeleteModelBindingFieldsParamsSchema = {
  modelId: string
}

export type DeleteModelBindingFieldsOperationResultSchema = AssemblyOperationResultSchema & {
  updatedBindingIds: readonly string[]
  deletedBindingIds: readonly string[]
  deletedBindingFieldIds: readonly string[]
}

export type DeleteBindingFieldParamsSchema = {
  bindingId: string
  id: string
}

export type DeleteBindingFieldOperationResultSchema = AssemblyOperationResultSchema & {
  bindingId: string | undefined
  bindingFieldId: string | undefined
}

export type SetCornerRadiusBindingParamsSchema = {
  modelId: string
  fields: readonly (keyof HasCornerRadiusSchema)[]
}

export type SetCornerRadiusBindingOperationResultSchema = AssemblyOperationResultSchema & {
  createdBindingId: string | undefined
  updatedBindingId: string | undefined
  deletedBindingId: string | undefined
  addedBindingFieldIds: readonly string[]
  removedBindingFieldIds: readonly string[]
}

export type SetStretchBindingParamsSchema = {
  modelId: string
  fields: readonly (keyof HasStretchSchema)[]
}

export type SetStretchBindingOperationResultSchema = AssemblyOperationResultSchema & {
  createdBindingId: string | undefined
  updatedBindingId: string | undefined
  deletedBindingId: string | undefined
  addedBindingFieldIds: readonly string[]
  removedBindingFieldIds: readonly string[]
}

export type SetDefaultPocketOpeningParamsSchema = {
  id: string
}

export type SetDefaultPocketOpeningOperationResultSchema = AssemblyOperationResultSchema & {
  pocketOpeningId: string | undefined
}

export type MoveComponentParamsSchema = {
  id: string
  targetParentId: string
  beforeComponentId: string | undefined
}

export type MoveComponentOperationResultSchema = AssemblyOperationResultSchema & {
  componentId: string | undefined
}

export type InsertPocketItemParamsSchema = {
  id: string
  componentId: string
  beforeItemId?: string
}

export type InsertPocketItemOperationResultSchema = AssemblyOperationResultSchema & {
  pocketItemId: string | undefined
  componentIds: readonly string[]
}

export type RemovePocketItemParamsSchema = {
  id: string
  pocketId: string
}

export type RemovePocketItemOperationResultSchema = AssemblyOperationResultSchema & {
  pocketItemId: string | undefined
  componentId: string | undefined
}

export type MoveHoleParamsSchema = {
  id: string
  targetComponentId: string
}

export type MoveHoleOperationResultSchema = AssemblyOperationResultSchema & {
  holeId: string | undefined
}

export type MoveStitchLineToHoleParamsSchema = {
  id: string
  targetType: 'hole'
  targetId: string
}

export type MoveStitchLineToComponentParamsSchema = {
  id: string
  targetType: 'component'
  targetId: string
}

export type MoveStitchLineParamsSchema = MoveStitchLineToHoleParamsSchema | MoveStitchLineToComponentParamsSchema

export type MoveStitchLineOperationResultSchema = AssemblyOperationResultSchema & {
  stitchLineId: string | undefined
}

export type UpdateComponentParamsSchema = {
  component: ComponentSchema
}

export type UpdateComponentOperationResultSchema = AssemblyOperationResultSchema & {
  componentId: string | undefined
}

export type UpdateHoleParamsSchema = {
  hole: HoleSchema
}

export type UpdateHoleOperationResultSchema = AssemblyOperationResultSchema & {
  holeId: string | undefined
}

export type UpdateStitchLineParamsSchema = {
  stitchLine: StitchLineSchema
}

export type UpdateStitchLineOperationResultSchema = AssemblyOperationResultSchema & {
  stitchLineId: string | undefined
}

export type UpdatePocketItemParamsSchema = {
  pocketItem: PocketItemSchema
}

export type UpdatePocketItemOperationResultSchema = AssemblyOperationResultSchema & {
  pocketItemId: string | undefined
}

export type UpdatePocketOpeningParamsSchema = {
  opening: PocketOpeningSchema
}

export type UpdatePocketOpeningOperationResultSchema = AssemblyOperationResultSchema & {
  pocketOpeningId: string | undefined
}

export type FlipParamsSchema = {
  model: ModelObjectSchema
  axis: FlipAxisSchema
}

export type FlipOperationResultSchema = AssemblyOperationResultSchema

export type AssemblyHistoryEntitySchema = 'component' | 'hole' | 'stitch-line' | 'opening' | 'pocket-item'

export type AssemblyHistoryThrottleKeySchema = `${AssemblyHistoryEntitySchema}:${string}`
