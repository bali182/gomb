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

export type AssemblyOperationSchema<Params> = (
  base: BaseAssemblyOperationParamsSchema,
  params: Params,
) => AssemblySchema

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

export type AddBindingParamsSchema = {
  type: BindingSchema['type']
}

export type AddBindingWithFieldsParamsSchema = {
  type: BindingSchema['type']
  fields: BindingFieldInputSchema[]
}

export type AddBindingsParamsSchema = {
  bindings: AddBindingWithFieldsParamsSchema[]
}

export type EditBindingsParamsSchema = {
  edits: BindingPropertyEditSchema[]
}

export type AddBindingFieldsParamsSchema = {
  bindingId: string
  fields: BindingFieldInputSchema[]
}

export type AddHoleParamsSchema = {
  targetId: string
}

export type AddPocketItemParamsSchema = HasColorSchema & {
  template: PocketItemTemplateSchema
  orientation: OrientationSchema
}

export type AddPocketOpeningParamsSchema = {
  type: PocketOpeningSchema['type']
}

export type AttachPocketOpeningParamsSchema = {
  openingId: string
  componentId: string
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

export type CloneRelatedModelActionSchema = 'clone' | 'ignore'
export type CloneRelatedBindingActionSchema = 'bind-separately' | 'add-to-existing' | 'ignore'
export type ClonePocketOpeningActionSchema = 'keep-original' | 'clone' | 'set-to-default'
export type ClonePocketItemActionSchema = 'keep-original' | 'ignore'

export type CloneRelatedModelSchema = {
  action: CloneRelatedModelActionSchema
}

export type CloneRelatedBindingSchema = {
  action: CloneRelatedBindingActionSchema
}

export type CloneRelatedPocketOpeningSchema = {
  action: ClonePocketOpeningActionSchema
}

export type CloneRelatedPocketItemSchema = {
  action: ClonePocketItemActionSchema
}

export type CloneComponentParamsSchema = {
  rootId: string
  children: Record<string, CloneRelatedModelSchema>
  holes: Record<string, CloneRelatedModelSchema>
  stitchLines: Record<string, CloneRelatedModelSchema>
  pocketOpenings: Record<string, CloneRelatedPocketOpeningSchema>
  pocketItems: Record<string, CloneRelatedPocketItemSchema>
  bindings: Record<string, CloneRelatedBindingSchema>
}

export type CloneHoleParamsSchema = {
  id: string
}

export type CloneStitchLineParamsSchema = {
  id: string
}

export type ClonePocketItemParamsSchema = {
  id: string
}

export type RotatePocketItemParamsSchema = {
  id: string
}

export type ClonePocketOpeningParamsSchema = {
  id: string
}

export type DeleteComponentParamsSchema = {
  id: string
}

export type DeleteHoleParamsSchema = {
  id: string
}

export type DeleteStitchLineParamsSchema = {
  id: string
}

export type DeletePocketItemParamsSchema = {
  id: string
}

export type DeletePocketOpeningParamsSchema = {
  id: string
}

export type DeleteBindingParamsSchema = {
  id: string
}

export type DeleteModelBindingFieldsParamsSchema = {
  modelId: string
}

export type DeleteBindingFieldParamsSchema = {
  bindingId: string
  id: string
}

export type SetCornerRadiusBindingParamsSchema = {
  modelId: string
  fields: readonly (keyof HasCornerRadiusSchema)[]
}

export type SetStretchBindingParamsSchema = {
  modelId: string
  fields: readonly (keyof HasStretchSchema)[]
}

export type SetDefaultPocketOpeningParamsSchema = {
  id: string
}

export type MoveComponentParamsSchema = {
  id: string
  targetParentId: string
  beforeComponentId: string | undefined
}

export type InsertPocketItemParamsSchema = {
  id: string
  componentId: string
  beforeItemId?: string
}

export type RemovePocketItemParamsSchema = {
  id: string
  pocketId: string
}

export type MoveHoleParamsSchema = {
  id: string
  targetComponentId: string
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

export type UpdateComponentParamsSchema = {
  component: ComponentSchema
}

export type UpdateHoleParamsSchema = {
  hole: HoleSchema
}

export type UpdateStitchLineParamsSchema = {
  stitchLine: StitchLineSchema
}

export type UpdatePocketItemParamsSchema = {
  pocketItem: PocketItemSchema
}

export type UpdatePocketOpeningParamsSchema = {
  opening: PocketOpeningSchema
}

export type FlipParamsSchema = {
  model: ModelObjectSchema
  axis: FlipAxisSchema
}

export type AssemblyHistoryEntitySchema = 'component' | 'hole' | 'stitch-line' | 'opening' | 'pocket-item'

export type AssemblyHistoryThrottleKeySchema = `${AssemblyHistoryEntitySchema}:${string}`
