import type { PocketItemTemplateIdSchema, PocketItemTemplateSchema } from '../schemas/pocketItemTemplate'
import { banknotes } from './banknotes'
import { cards } from './cards'

export const customPocketItemTemplate: PocketItemTemplateSchema<'custom'> = {
  id: 'custom',
  width: 100,
  height: 60,
}

export const pocketItemTemplates: Record<PocketItemTemplateIdSchema, PocketItemTemplateSchema> = Object.fromEntries(
  [...cards, ...banknotes, customPocketItemTemplate].map((item) => [item.id, item]),
) as Record<PocketItemTemplateIdSchema, PocketItemTemplateSchema>
