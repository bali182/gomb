import type {
  HasColorSchema,
  HasCornerRadiusSchema,
  HasIdSchema,
  HasNameSchema,
  HasSizeSchema,
  HasTypeSchema,
} from './common'

export type PocketItemSchema = HasTypeSchema<'pocket-item'> &
  HasIdSchema &
  HasNameSchema &
  HasSizeSchema &
  HasColorSchema &
  HasCornerRadiusSchema

export type PocketItemInferedTypeSchema = 'card' | 'banknote' | 'custom'
