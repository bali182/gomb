import { EqualBindingSchema } from './bindings'
import {
  FrontPocketSchema,
  GuideSchema,
  PanelSchema,
  PocketClusterSchema,
  RootPanelFaceSchema,
  RootPanelSchema,
  TPocketSchema,
} from './components'
import { HoleSchema } from './hole'
import { PocketItemSchema } from './pocketItem'
import {
  OpticalIllusionPocketOpeningSchema,
  RecessedPocketOpeningSchema,
  SlantedPocketOpeningSchema,
  StraightPocketOpeningSchema,
} from './pocketOpening'
import { ComponentBoundsStitchLineSchema, TPocketStitchLineSchema } from './stitching'

// Components
export type RootPanelSelectionIdSchema = `${RootPanelSchema['type']}:${string}`
export type RootPanelFaceSelectionIdSchema = `${RootPanelFaceSchema['type']}:${string}`
export type PanelSelectionIdSchema = `${PanelSchema['type']}:${string}`
export type PocketClusterSelectionIdSchema = `${PocketClusterSchema['type']}:${string}`
export type FrontPocketSelectionIdSchema = `${FrontPocketSchema['type']}:${string}`
export type TPocketSelectionIdSchema = `${TPocketSchema['type']}:${string}`
export type GuideSelectionIdSchema = `${GuideSchema['type']}:${string}`

export type ComponentSelectionIdSchema =
  | RootPanelSelectionIdSchema
  | RootPanelFaceSelectionIdSchema
  | PanelSelectionIdSchema
  | PocketClusterSelectionIdSchema
  | FrontPocketSelectionIdSchema
  | TPocketSelectionIdSchema
  | GuideSelectionIdSchema

// Stitchlines
export type ComponentBoundsStitchLineSelectionIdSchema = `${ComponentBoundsStitchLineSchema['type']}:${string}`
export type TPocketStitchLineSelectionIdSchema = `${TPocketStitchLineSchema['type']}:${string}`

export type StitchLineSelectionIdSchema =
  | ComponentBoundsStitchLineSelectionIdSchema
  | TPocketStitchLineSelectionIdSchema

// Holes
export type HoleSelectionIdSchema = `${HoleSchema['type']}:${string}`

// Bindings
export type EqualBindingSelectionIdSchema = `${EqualBindingSchema['type']}:${string}`
export type BindingSelectionIdSchema = EqualBindingSelectionIdSchema

// Pocket openings
export type StraightPocketOpeningSelectionIdSchema = `${StraightPocketOpeningSchema['type']}:${string}`
export type RecessedPocketOpeningSelectionIdSchema = `${RecessedPocketOpeningSchema['type']}:${string}`
export type SlantedPocketOpeningSelectionIdSchema = `${SlantedPocketOpeningSchema['type']}:${string}`
export type OpticalIllusionPocketOpeningSelectionIdSchema = `${OpticalIllusionPocketOpeningSchema['type']}:${string}`

export type PocketOpeningSelectionIdSchema =
  | StraightPocketOpeningSelectionIdSchema
  | RecessedPocketOpeningSelectionIdSchema
  | SlantedPocketOpeningSelectionIdSchema
  | OpticalIllusionPocketOpeningSelectionIdSchema

// Pocket items
export type PocketItemSelectionIdSchema = `${PocketItemSchema['type']}:${string}`

// Pocket item instance (pocketId, itemId)
export type PocketItemReferenceSelectionIdSchema = `pocket-item-reference:${string}:${string}`

// Assembly item
export type AssemblyItemSelectionIdSchema =
  | ComponentSelectionIdSchema
  | StitchLineSelectionIdSchema
  | HoleSelectionIdSchema
  | BindingSelectionIdSchema
  | PocketOpeningSelectionIdSchema
  | PocketItemSelectionIdSchema

// Any selection, custom selections belong here
export type SelectionIdSchema = AssemblyItemSelectionIdSchema | PocketItemReferenceSelectionIdSchema
