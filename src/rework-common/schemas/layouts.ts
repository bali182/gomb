import {
  HasAnchorSchema,
  HasAutoGapSchema,
  HasGapSchema,
  HasPocketOrientationSchema,
  HasPocketStepSchema,
  HasTypeSchema,
} from './common'

export type HorizontalLayoutSchema = HasTypeSchema<'horizontal-layout'> &
  HasGapSchema &
  HasAutoGapSchema &
  HasAnchorSchema

export type VerticalLayoutSchema = HasTypeSchema<'vertical-layout'> & HasGapSchema & HasAutoGapSchema & HasAnchorSchema

export type AnchoredLayoutSchema = HasTypeSchema<'anchored-layout'>

export type PocketClusterLayoutSchema = HasTypeSchema<'pocket-cluster-layout'> &
  HasPocketStepSchema &
  HasPocketOrientationSchema

export type ComponentLayoutSchema =
  | HorizontalLayoutSchema
  | VerticalLayoutSchema
  | AnchoredLayoutSchema
  | PocketClusterLayoutSchema
