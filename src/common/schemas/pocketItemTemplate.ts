import { HasCornerRadiusSchema, HasIdSchema, HasNameSchema, HasSizeSchema } from './common'
import { CurrencyIdSchema } from './currency'

export type CardSchemaId = 'ID-1' | 'ID-2' | 'ID-3'

export type PocketItemTemplateIdSchema = CardSchemaId | CurrencyIdSchema

export type TranslatedCurrencyTemplateGroupIdSchema =
  | 'african-banknotes'
  | 'asian-banknotes'
  | 'european-banknotes'
  | 'north-american-banknotes'
  | 'oceanian-banknotes'
  | 'south-american-banknotes'

export type TranslatedPocketItemTemplateGroupIdSchema = TranslatedCurrencyTemplateGroupIdSchema | 'cards'

export type PocketItemTemplateSchema<Id extends PocketItemTemplateIdSchema = PocketItemTemplateIdSchema> =
  HasIdSchema<Id> & Partial<HasCornerRadiusSchema> & HasSizeSchema

export type TranslatedPocketItemTemplateSchema = PocketItemTemplateSchema & HasNameSchema

export type TranslatedPocketItemTemplateGroupSchema = HasNameSchema &
  HasIdSchema<TranslatedPocketItemTemplateGroupIdSchema> & {
    items: TranslatedPocketItemTemplateSchema[]
  }
