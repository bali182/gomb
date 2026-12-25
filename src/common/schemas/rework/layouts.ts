import { HasAnchorSchema, HasGapSchema, HasPocketOrientationSchema, HasPocketStepSchema, HasTypeSchema } from './common'

export type HorizontalLayoutSchema = HasTypeSchema<'horizontal-layout'> & HasGapSchema & HasAnchorSchema

export type VerticalLayoutSchema = HasTypeSchema<'vertical-layout'> & HasGapSchema & HasAnchorSchema

export type AnchoredLayoutSchema = HasTypeSchema<'anchored-layout'>

export type PocketClusterLayoutSchema = HasTypeSchema<'pocket-cluster-layout'> &
  HasPocketStepSchema &
  HasPocketOrientationSchema

export type ComponentLayoutSchema =
  | HorizontalLayoutSchema
  | VerticalLayoutSchema
  | AnchoredLayoutSchema
  | PocketClusterLayoutSchema
