import type { HasIdSchema, HasTypeSchema } from './common'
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

/**
 * Produces the dot-separated paths to every possible leaf value of Value.
 * Objects and unions are traversed; primitives and arrays are leaves.
 */
type BindingPathSchema<Value, Prefix extends string = ''> = Value extends undefined
  ? never
  : Value extends readonly unknown[]
    ? Prefix
    : Value extends object
      ? {
          [Key in keyof Value & string]: BindingPathSchema<Value[Key], Prefix extends '' ? Key : `${Prefix}.${Key}`>
        }[keyof Value & string]
      : Prefix

/**
 * Selects a subset of Paths. Selected is constrained to Paths, so a path that
 * does not exist in the generated union is a compile-time error.
 */
type NarrowPathsSchema<Paths extends string, Selected extends Paths> = Extract<Paths, Selected>

export type HasBindingFieldsSchema = {
  fields: BindingFieldSchema[]
}

export type HasModelIdSchema = {
  modelId: string
}

export type HasFieldSchema<Field extends string> = {
  field: Field
}

/*
 * The manually selected bindable paths for each model. A listed path is not
 * guaranteed to exist on every runtime instance: an optional face or placement,
 * or the current layout variant, may not contain it. Availability is checked at
 * runtime. Fields not listed here are not offered for binding.
 */

export type PanelBindingPathSchema = NarrowPathsSchema<
  BindingPathSchema<PanelSchema>,
  | 'width'
  | 'height'
  | 'topLeftRadius'
  | 'topRightRadius'
  | 'bottomLeftRadius'
  | 'bottomRightRadius'
  | 'topStretch'
  | 'rightStretch'
  | 'bottomStretch'
  | 'leftStretch'
  | 'front.layout.gap'
  | 'front.layout.anchor'
  | 'front.layout.pocketStep'
  | 'front.layout.pocketOrientation'
  | 'back.layout.gap'
  | 'back.layout.anchor'
  | 'back.layout.pocketStep'
  | 'back.layout.pocketOrientation'
  | 'placement.anchor'
  | 'placement.xAnchor'
  | 'placement.yAnchor'
  | 'placement.xOffset'
  | 'placement.yOffset'
>

export type ComponentBoundsStitchLineBindingPathSchema = NarrowPathsSchema<
  BindingPathSchema<ComponentBoundsStitchLineSchema>,
  | 'startOffset'
  | 'endOffset'
  | 'stitchDirection'
  | 'topLeftRadius'
  | 'topRightRadius'
  | 'bottomLeftRadius'
  | 'bottomRightRadius'
>

export type FrontPocketBindingPathSchema = NarrowPathsSchema<
  BindingPathSchema<FrontPocketSchema>,
  | 'topLeftRadius'
  | 'topRightRadius'
  | 'bottomLeftRadius'
  | 'bottomRightRadius'
  | 'openingId'
  | 'itemIds'
  | 'itemCrossAxisOffset'
  | 'itemOpeningOffset'
  | 'front.layout.gap'
  | 'front.layout.anchor'
  | 'front.layout.pocketStep'
  | 'front.layout.pocketOrientation'
  | 'back.layout.gap'
  | 'back.layout.anchor'
  | 'back.layout.pocketStep'
  | 'back.layout.pocketOrientation'
>

export type TPocketBindingPathSchema = NarrowPathsSchema<
  BindingPathSchema<TPocketSchema>,
  'tPocketTabWidth' | 'tPocketTaper' | 'openingId' | 'itemIds' | 'itemCrossAxisOffset' | 'itemOpeningOffset'
>

export type HoleBindingPathSchema = NarrowPathsSchema<
  BindingPathSchema<HoleSchema>,
  | 'width'
  | 'height'
  | 'topLeftRadius'
  | 'topRightRadius'
  | 'bottomLeftRadius'
  | 'bottomRightRadius'
  | 'xAnchor'
  | 'yAnchor'
  | 'xOffset'
  | 'yOffset'
  | 'topStretch'
  | 'rightStretch'
  | 'bottomStretch'
  | 'leftStretch'
>

export type PocketItemBindingPathSchema = NarrowPathsSchema<
  BindingPathSchema<PocketItemSchema>,
  'width' | 'height' | 'topLeftRadius' | 'topRightRadius' | 'bottomLeftRadius' | 'bottomRightRadius'
>

export type RecessedPocketOpeningBindingPathSchema = NarrowPathsSchema<
  BindingPathSchema<RecessedPocketOpeningSchema>,
  'recessOuterInset' | 'recessInnerOffset' | 'recessOuterRadius' | 'recessInnerRadius' | 'recessDepth'
>

export type SlantedPocketOpeningBindingPathSchema = NarrowPathsSchema<
  BindingPathSchema<SlantedPocketOpeningSchema>,
  'slantOffset' | 'slantSide'
>

export type OpticalIllusionPocketOpeningBindingPathSchema = NarrowPathsSchema<
  BindingPathSchema<OpticalIllusionPocketOpeningSchema>,
  'illusionSide' | 'illusionStartInset' | 'illusionEndInset' | 'illusionLeadingRadius' | 'illusionTrailingRadius'
>

export type TPocketStitchLineBindingPathSchema = NarrowPathsSchema<
  BindingPathSchema<TPocketStitchLineSchema>,
  'startOffset' | 'endOffset' | 'stitchDirection'
>

export type PocketClusterStitchLineBindingPathSchema = NarrowPathsSchema<
  BindingPathSchema<PocketClusterStitchLineSchema>,
  'startOffset' | 'endOffset' | 'stitchDirection'
>

export type StitchLineVisualsBindingPathSchema = NarrowPathsSchema<
  BindingPathSchema<StitchLineVisualsSchema>,
  | 'colors.stitchHoleColor'
  | 'colors.stitchLineColor'
  | 'colors.threadColor'
  | 'geometry.stitchMargin'
  | 'geometry.stitchHoleDistance'
  | 'appearance.stitchLineThickness'
  | 'appearance.threadThickness'
  | 'style.stitchHoleLength'
  | 'style.stitchHoleThickness'
>

export type ModelBindingPathSchema =
  | PanelBindingPathSchema
  | ComponentBoundsStitchLineBindingPathSchema
  | FrontPocketBindingPathSchema
  | TPocketBindingPathSchema
  | HoleBindingPathSchema
  | PocketItemBindingPathSchema
  | RecessedPocketOpeningBindingPathSchema
  | SlantedPocketOpeningBindingPathSchema
  | OpticalIllusionPocketOpeningBindingPathSchema
  | TPocketStitchLineBindingPathSchema
  | PocketClusterStitchLineBindingPathSchema
  | StitchLineVisualsBindingPathSchema

type BaseBindingFieldSchema<Type extends string, Field extends string> = HasIdSchema &
  HasTypeSchema<Type> &
  HasModelIdSchema &
  HasFieldSchema<Field>

export type PocketItemBindingFieldSchema = BaseBindingFieldSchema<
  'pocket-item-binding-field',
  PocketItemBindingPathSchema
>

export type HoleBindingFieldSchema = BaseBindingFieldSchema<'hole-binding-field', HoleBindingPathSchema>

export type PanelBindingFieldSchema = BaseBindingFieldSchema<'panel-binding-field', PanelBindingPathSchema>

export type FrontPocketBindingFieldSchema = BaseBindingFieldSchema<
  'front-pocket-binding-field',
  FrontPocketBindingPathSchema
>

export type TPocketBindingFieldSchema = BaseBindingFieldSchema<'t-pocket-binding-field', TPocketBindingPathSchema>

export type RecessedPocketOpeningBindingFieldSchema = BaseBindingFieldSchema<
  'recessed-binding-field',
  RecessedPocketOpeningBindingPathSchema
>

export type SlantedPocketOpeningBindingFieldSchema = BaseBindingFieldSchema<
  'slanted-binding-field',
  SlantedPocketOpeningBindingPathSchema
>

export type OpticalIllusionPocketOpeningBindingFieldSchema = BaseBindingFieldSchema<
  'optical-illusion-binding-field',
  OpticalIllusionPocketOpeningBindingPathSchema
>

export type ComponentBoundsStitchLineBindingFieldSchema = BaseBindingFieldSchema<
  'component-bounds-stitch-line-binding-field',
  ComponentBoundsStitchLineBindingPathSchema
>

export type TPocketStitchLineBindingFieldSchema = BaseBindingFieldSchema<
  't-pocket-stitch-line-binding-field',
  TPocketStitchLineBindingPathSchema
>

export type PocketClusterStitchLineBindingFieldSchema = BaseBindingFieldSchema<
  'pocket-cluster-stitch-line-binding-field',
  PocketClusterStitchLineBindingPathSchema
>

export type StitchLineVisualsBindingFieldSchema = BaseBindingFieldSchema<
  'stitch-line-visuals-binding-field',
  StitchLineVisualsBindingPathSchema
>

export type BindingFieldSchema =
  | PocketItemBindingFieldSchema
  | HoleBindingFieldSchema
  | PanelBindingFieldSchema
  | FrontPocketBindingFieldSchema
  | TPocketBindingFieldSchema
  | RecessedPocketOpeningBindingFieldSchema
  | SlantedPocketOpeningBindingFieldSchema
  | OpticalIllusionPocketOpeningBindingFieldSchema
  | ComponentBoundsStitchLineBindingFieldSchema
  | TPocketStitchLineBindingFieldSchema
  | PocketClusterStitchLineBindingFieldSchema
  | StitchLineVisualsBindingFieldSchema

export type BindingValueSchema = string | number | boolean | undefined | string[]

export type BindingSchema = HasIdSchema & HasTypeSchema<'binding'> & HasBindingFieldsSchema
