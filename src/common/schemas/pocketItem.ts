import type { HasColorSchema, HasCornerRadiusSchema, HasIdentitySchema, HasSizeSchema, HasTypeSchema } from './common'

export type PocketItemSchema = HasTypeSchema<'pocket-item'> &
  HasIdentitySchema &
  HasSizeSchema &
  HasColorSchema &
  HasCornerRadiusSchema

// TODO remove this
/** Orientation on screen: landscape is wider, portrait is taller. */
export type PocketItemOrientationSchema = 'landscape' | 'portrait'
