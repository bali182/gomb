import { createContext, useContext, useMemo, type FC, type PropsWithChildren } from 'react'
import {
  africanBanknotes,
  asianBanknotes,
  banknotes,
  europeanBanknotes,
  northAmericanBanknotes,
  oceanianBanknotes,
  southAmericanBanknotes,
} from '../data/banknotes'
import { cards } from '../data/cards'
import { customPocketItemTemplate } from '../data/pocketItemTemplates'
import { useTranslation } from '../hooks/useTranslation'
import type { HasNameSchema, HasSizeSchema } from '../schemas/common'
import type { CurrencyIdSchema } from '../schemas/currency'
import type { PocketItemInferedTypeSchema, PocketItemSchema } from '../schemas/pocketItem'
import type {
  PocketItemTemplateSchema,
  TranslatedCurrencyTemplateGroupIdSchema,
  TranslatedPocketItemTemplateGroupSchema,
} from '../schemas/pocketItemTemplate'
import type { TranslationResult } from '../translations/getTranslation'
import { isDefined } from '../utils/isDefined'

type PocketItemTemplatesContextValue = {
  groups: TranslatedPocketItemTemplateGroupSchema[]
  inferPocketItemType: (item: PocketItemSchema) => PocketItemInferedTypeSchema
}

const PocketItemTemplatesContext = createContext<PocketItemTemplatesContextValue | undefined>(undefined)

export const PocketItemTemplatesProvider: FC<PropsWithChildren> = ({ children }) => {
  const translation = useTranslation()

  const value = useMemo<PocketItemTemplatesContextValue>(() => {
    const customGroup: TranslatedPocketItemTemplateGroupSchema = {
      id: 'custom',
      items: [{ ...customPocketItemTemplate, name: translation.t.data.pocketItemTemplates.custom }],
    }
    const cardsGroup: TranslatedPocketItemTemplateGroupSchema = {
      id: 'cards',
      name: translation.t.data.pocketItemGroups.cards,
      items: cards.map((item) => ({ ...item, name: translation.t.data.pocketItemTemplates[item.id] })),
    }

    const banknoteGroups = [
      createBanknoteGroup('african-banknotes', africanBanknotes, translation),
      createBanknoteGroup('asian-banknotes', asianBanknotes, translation),
      createBanknoteGroup('european-banknotes', europeanBanknotes, translation),
      createBanknoteGroup('north-american-banknotes', northAmericanBanknotes, translation),
      createBanknoteGroup('oceanian-banknotes', oceanianBanknotes, translation),
      createBanknoteGroup('south-american-banknotes', southAmericanBanknotes, translation),
    ].sort((first, second) => first.name.localeCompare(second.name, translation.language))

    return { groups: [customGroup, cardsGroup, ...banknoteGroups], inferPocketItemType }
  }, [translation])

  return <PocketItemTemplatesContext.Provider value={value}>{children}</PocketItemTemplatesContext.Provider>
}

export const usePocketItemTemplates = (): PocketItemTemplatesContextValue => {
  const context = useContext(PocketItemTemplatesContext)
  if (!isDefined(context)) {
    throw new Error('usePocketItemTemplates must be used within PocketItemTemplatesProvider')
  }
  return context
}

const getPocketItemSizeKey = ({ width, height }: HasSizeSchema): string =>
  `${Math.min(width, height)}:${Math.max(width, height)}`

const pocketItemTypesBySize = new Map<string, PocketItemInferedTypeSchema>([
  ...banknotes.map((item): [string, PocketItemInferedTypeSchema] => [getPocketItemSizeKey(item), 'banknote']),
  ...cards.map((item): [string, PocketItemInferedTypeSchema] => [getPocketItemSizeKey(item), 'card']),
])

const inferPocketItemType = (item: PocketItemSchema): PocketItemInferedTypeSchema =>
  pocketItemTypesBySize.get(getPocketItemSizeKey(item)) ?? 'custom'

const createBanknoteGroup = (
  id: TranslatedCurrencyTemplateGroupIdSchema,
  items: Partial<Record<CurrencyIdSchema, PocketItemTemplateSchema<CurrencyIdSchema>>>,
  { t, language }: TranslationResult,
): TranslatedPocketItemTemplateGroupSchema & HasNameSchema => ({
  id,
  name: t.data.pocketItemGroups[id],
  items: Object.values(items)
    .filter(isDefined)
    .map((item) => ({ ...item, name: t.data.pocketItemTemplates[item.id] }))
    .sort((first, second) => first.name.localeCompare(second.name, language)),
})
