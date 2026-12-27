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
import type { FrontPocketSchema, PanelSchema, TPocketSchema } from './components'
import type { HoleSchema } from './hole'
import type { PocketItemSchema } from './pocketItem'
import type {
  OpticalIllusionPocketOpeningSchema,
  RecessedPocketOpeningSchema,
  SlantedPocketOpeningSchema,
} from './pocketOpenings'
import type {
  ComponentBoundsStitchLineSchema,
  PocketClusterStitchLineSchema,
  TPocketStitchLineSchema,
} from './stitching'
import type { StitchLineVisualsSchema } from './stitchingVisuals'

export type BindablePathResolverSchema<Model, Paths extends string> = (model: Model) => Paths[]

export type BindablePathResolversSchema = {
  'pocket-item-binding-field': BindablePathResolverSchema<PocketItemSchema, PocketItemBindingPathSchema>
  'hole-binding-field': BindablePathResolverSchema<HoleSchema, HoleBindingPathSchema>
  'panel-binding-field': BindablePathResolverSchema<PanelSchema, PanelBindingPathSchema>
  'front-pocket-binding-field': BindablePathResolverSchema<FrontPocketSchema, FrontPocketBindingPathSchema>
  't-pocket-binding-field': BindablePathResolverSchema<TPocketSchema, TPocketBindingPathSchema>
  'recessed-binding-field': BindablePathResolverSchema<
    RecessedPocketOpeningSchema,
    RecessedPocketOpeningBindingPathSchema
  >
  'slanted-binding-field': BindablePathResolverSchema<SlantedPocketOpeningSchema, SlantedPocketOpeningBindingPathSchema>
  'optical-illusion-binding-field': BindablePathResolverSchema<
    OpticalIllusionPocketOpeningSchema,
    OpticalIllusionPocketOpeningBindingPathSchema
  >
  'component-bounds-stitch-line-binding-field': BindablePathResolverSchema<
    ComponentBoundsStitchLineSchema,
    ComponentBoundsStitchLineBindingPathSchema
  >
  't-pocket-stitch-line-binding-field': BindablePathResolverSchema<
    TPocketStitchLineSchema,
    TPocketStitchLineBindingPathSchema
  >
  'pocket-cluster-stitch-line-binding-field': BindablePathResolverSchema<
    PocketClusterStitchLineSchema,
    PocketClusterStitchLineBindingPathSchema
  >
  'stitch-line-visuals-binding-field': BindablePathResolverSchema<
    StitchLineVisualsSchema,
    StitchLineVisualsBindingPathSchema
  >
}
