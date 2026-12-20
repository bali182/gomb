import { useCallback, useMemo } from 'react'
import type { IconType } from 'react-icons'
import { usePocketItemTemplates } from '../contexts/PocketItemTemplatesContext'
import type {
  PocketItemTemplateIdSchema,
  PocketItemTemplateSchema,
  TranslatedPocketItemTemplateGroupIdSchema,
  TranslatedPocketItemTemplateGroupSchema,
  TranslatedPocketItemTemplateSchema,
} from '../schemas/pocketItemTemplate'
import { getPocketItemIcon } from '../utils/getPocketItemIcon'

export type UseFilteredPocketItemTemplatesResultSchema = {
  groups: TranslatedPocketItemTemplateGroupSchema[]
  filteredGroups: TranslatedPocketItemTemplateGroupSchema[]
  getIcon: (template: PocketItemTemplateSchema) => IconType
}

export const useFilteredPocketItemTemplates = (
  filter: (item: TranslatedPocketItemTemplateSchema) => boolean,
): UseFilteredPocketItemTemplatesResultSchema => {
  const { groups } = usePocketItemTemplates()

  const groupIdByItemId = useMemo<Record<PocketItemTemplateIdSchema, TranslatedPocketItemTemplateGroupIdSchema>>(
    () =>
      Object.fromEntries(groups.flatMap((group) => group.items.map((item) => [item.id, group.id]))) as Record<
        PocketItemTemplateIdSchema,
        TranslatedPocketItemTemplateGroupIdSchema
      >,
    [groups],
  )

  const getIcon = useCallback(
    (template: PocketItemTemplateSchema): IconType => {
      const groupId = groupIdByItemId[template.id]
      switch (groupId) {
        case 'custom':
          return getPocketItemIcon('custom')
        case 'cards':
          return getPocketItemIcon('card')
        case 'african-banknotes':
        case 'asian-banknotes':
        case 'european-banknotes':
        case 'north-american-banknotes':
        case 'oceanian-banknotes':
        case 'south-american-banknotes':
          return getPocketItemIcon('banknote')
      }
    },
    [groupIdByItemId],
  )

  return useMemo<UseFilteredPocketItemTemplatesResultSchema>(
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
