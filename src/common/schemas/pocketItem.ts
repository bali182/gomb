import type { HasColorSchema, HasCornerRadiusSchema, HasIdentitySchema, HasSizeSchema, HasTypeSchema } from './common'

export type PocketItemSchema = HasTypeSchema<'pocket-item'> &
  HasIdentitySchema &
  HasSizeSchema &
  HasColorSchema &
  HasCornerRadiusSchema
