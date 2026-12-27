import type {
  ComponentBoundsStitchLineBindingPathSchema,
  FrontPocketBindingPathSchema,
  HoleBindingPathSchema,
  ModelBindingPathSchema,
  OpticalIllusionPocketOpeningBindingPathSchema,
  PanelBindingPathSchema,
  PocketClusterStitchLineBindingPathSchema,
  PocketItemBindingPathSchema,
  RecessedPocketOpeningBindingPathSchema,
  SlantedPocketOpeningBindingPathSchema,
  StitchLineVisualsBindingPathSchema,
  TPocketBindingPathSchema,
  TPocketStitchLineBindingPathSchema,
} from './bindings'
import type { ModelObjectSchema } from './modelObject'

export type BindingFieldBlockReasonSchema = 'auto-width' | 'auto-height' | 'auto-gap' | 'auto-corner-radius'

export type BindingFieldBlockerSchema = (model: ModelObjectSchema) => BindingFieldBlockReasonSchema | undefined

export type ModelBindingFieldBlockersSchema<Paths extends ModelBindingPathSchema = ModelBindingPathSchema> = Partial<
  Record<Paths, BindingFieldBlockerSchema>
>

export type BindingFieldBlockerDefinitionsSchema = {
  'pocket-item-binding-field': ModelBindingFieldBlockersSchema<PocketItemBindingPathSchema>
  'hole-binding-field': ModelBindingFieldBlockersSchema<HoleBindingPathSchema>
  'panel-binding-field': ModelBindingFieldBlockersSchema<PanelBindingPathSchema>
  'front-pocket-binding-field': ModelBindingFieldBlockersSchema<FrontPocketBindingPathSchema>
  't-pocket-binding-field': ModelBindingFieldBlockersSchema<TPocketBindingPathSchema>
  'recessed-binding-field': ModelBindingFieldBlockersSchema<RecessedPocketOpeningBindingPathSchema>
  'slanted-binding-field': ModelBindingFieldBlockersSchema<SlantedPocketOpeningBindingPathSchema>
  'optical-illusion-binding-field': ModelBindingFieldBlockersSchema<OpticalIllusionPocketOpeningBindingPathSchema>
  'component-bounds-stitch-line-binding-field': ModelBindingFieldBlockersSchema<ComponentBoundsStitchLineBindingPathSchema>
  't-pocket-stitch-line-binding-field': ModelBindingFieldBlockersSchema<TPocketStitchLineBindingPathSchema>
  'pocket-cluster-stitch-line-binding-field': ModelBindingFieldBlockersSchema<PocketClusterStitchLineBindingPathSchema>
  'stitch-line-visuals-binding-field': ModelBindingFieldBlockersSchema<StitchLineVisualsBindingPathSchema>
}
