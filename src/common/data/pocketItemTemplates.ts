import type { PocketItemTemplateIdSchema, PocketItemTemplateSchema } from '../schemas/pocketItemTemplate'
import { banknotes } from './banknotes'
import { cards } from './cards'

export const pocketItemTemplates: Record<PocketItemTemplateIdSchema, PocketItemTemplateSchema> = Object.fromEntries(
  [...cards, ...banknotes].map((item) => [item.id, item]),
) as Record<PocketItemTemplateIdSchema, PocketItemTemplateSchema>
