import type {
  ComponentBoundsStitchLineBindingPathSchema,
  FrontPocketBindingPathSchema,
  HoleBindingPathSchema,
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

export type BindingCompatibilityGroupSchema =
  | 'string'
  | 'string[]'
  | 'number'
  | 'boolean'
  | 'enum:anchor'
  | 'enum:pocket-orientation'
  | 'enum:pocket-opening-side'
  | 'enum:stitch-direction'
  | 'reference:pocket-opening'
  | 'field:stitch-margin'
  | 'field:stitch-hole-length'
  | 'field:stitch-hole-distance'
  | 'field:stitch-hole-thickness'
  | 'field:stitch-line-thickness'
  | 'field:thread-thickness'

export type BindingFieldCompatibilitySchema = {
  'pocket-item-binding-field': Record<PocketItemBindingPathSchema, BindingCompatibilityGroupSchema>
  'hole-binding-field': Record<HoleBindingPathSchema, BindingCompatibilityGroupSchema>
  'panel-binding-field': Record<PanelBindingPathSchema, BindingCompatibilityGroupSchema>
  'front-pocket-binding-field': Record<FrontPocketBindingPathSchema, BindingCompatibilityGroupSchema>
  't-pocket-binding-field': Record<TPocketBindingPathSchema, BindingCompatibilityGroupSchema>
  'recessed-binding-field': Record<RecessedPocketOpeningBindingPathSchema, BindingCompatibilityGroupSchema>
  'slanted-binding-field': Record<SlantedPocketOpeningBindingPathSchema, BindingCompatibilityGroupSchema>
  'optical-illusion-binding-field': Record<
    OpticalIllusionPocketOpeningBindingPathSchema,
    BindingCompatibilityGroupSchema
  >
  'component-bounds-stitch-line-binding-field': Record<
    ComponentBoundsStitchLineBindingPathSchema,
    BindingCompatibilityGroupSchema
  >
  't-pocket-stitch-line-binding-field': Record<TPocketStitchLineBindingPathSchema, BindingCompatibilityGroupSchema>
  'pocket-cluster-stitch-line-binding-field': Record<
    PocketClusterStitchLineBindingPathSchema,
    BindingCompatibilityGroupSchema
  >
  'stitch-line-visuals-binding-field': Record<StitchLineVisualsBindingPathSchema, BindingCompatibilityGroupSchema>
}
