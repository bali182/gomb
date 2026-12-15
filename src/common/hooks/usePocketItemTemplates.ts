import { useCallback, useMemo } from 'react'
import type { IconType } from 'react-icons'
import { PiCreditCard, PiEmpty, PiMoney } from 'react-icons/pi'

import {
  africanBanknotes,
  asianBanknotes,
  europeanBanknotes,
  northAmericanBanknotes,
  oceanianBanknotes,
  southAmericanBanknotes,
} from '../data/banknotes'
import { cards } from '../data/cards'
import type { CurrencyIdSchema } from '../schemas/currency'
import type {
  CataloguePocketItemTemplateIdSchema,
  PocketItemTemplateSchema,
  TranslatedCurrencyTemplateGroupIdSchema,
  TranslatedPocketItemTemplateGroupIdSchema,
  TranslatedPocketItemTemplateGroupSchema,
  TranslatedPocketItemTemplateSchema,
} from '../schemas/pocketItemTemplate'
import { TranslationResult } from '../translations/getTranslation'
import { isDefined } from '../utils/isDefined'
import { useTranslation } from './useTranslation'

export type UsePocketItemTemplatesResultSchema = {
  groups: TranslatedPocketItemTemplateGroupSchema[]
  filteredGroups: TranslatedPocketItemTemplateGroupSchema[]
  getIcon: (template: PocketItemTemplateSchema) => IconType
}

export const usePocketItemTemplates = (
  filter: (item: TranslatedPocketItemTemplateSchema) => boolean,
): UsePocketItemTemplatesResultSchema => {
  const translation = useTranslation()

  const groups = useMemo<TranslatedPocketItemTemplateGroupSchema[]>(() => {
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
    return [cardsGroup, ...banknoteGroups]
  }, [translation])

  const groupIdByItemId = useMemo<
    Record<CataloguePocketItemTemplateIdSchema, TranslatedPocketItemTemplateGroupIdSchema>
  >(
    () =>
      Object.fromEntries(groups.flatMap((group) => group.items.map((item) => [item.id, group.id]))) as Record<
        CataloguePocketItemTemplateIdSchema,
        TranslatedPocketItemTemplateGroupIdSchema
      >,
    [groups],
  )

  const getIcon = useCallback(
    (template: PocketItemTemplateSchema): IconType => {
      if (template.id === 'custom') {
        return PiEmpty
      }
      const groupId = groupIdByItemId[template.id]
      switch (groupId) {
        case 'cards':
          return PiCreditCard
        case 'african-banknotes':
        case 'asian-banknotes':
        case 'european-banknotes':
        case 'north-american-banknotes':
        case 'oceanian-banknotes':
        case 'south-american-banknotes':
          return PiMoney
      }
    },
    [groupIdByItemId],
  )

  return useMemo<UsePocketItemTemplatesResultSchema>(
    () => ({
      groups,
      filteredGroups: groups
        .map((group) => ({ ...group, items: group.items.filter(filter) }))
        .filter((group) => group.items.length > 0),
      getIcon,
    }),
    [filter, groups, getIcon],
  )
}

const createBanknoteGroup = (
  id: TranslatedCurrencyTemplateGroupIdSchema,
  items: Partial<Record<CurrencyIdSchema, PocketItemTemplateSchema<CurrencyIdSchema>>>,
  { t, language }: TranslationResult,
): TranslatedPocketItemTemplateGroupSchema => ({
  id,
  name: t.data.pocketItemGroups[id],
  items: Object.values(items)
    .filter(isDefined)
    .map((item) => ({ ...item, name: t.data.pocketItemTemplates[item.id] }))
    .sort((first, second) => first.name.localeCompare(second.name, language)),
})
