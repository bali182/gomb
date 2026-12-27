import { PanelSchema } from './components'
import { ComponentBoundsStitchLineSchema } from './stitching'

/**
 * Produces the dot-separated paths to every possible leaf value of Value.
 * Objects and unions are traversed; primitives and arrays are leaves.
 */
export type BindingPathSchema<Value, Prefix extends string = ''> = Value extends undefined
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
export type ModelBindingPathSchema = PanelBindingPathSchema | ComponentBoundsStitchLineBindingPathSchema
