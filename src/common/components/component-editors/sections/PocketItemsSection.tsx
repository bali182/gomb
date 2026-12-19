import { Box, HStack, Menu, Portal, Tag, Text, type MenuSelectionDetails } from '@chakra-ui/react'
import { useCallback, useMemo, type FC } from 'react'
import { PiInfo, PiPlusCircle } from 'react-icons/pi'
import { usePocketItemTemplates } from '../../../contexts/PocketItemTemplatesContext'
import { useAssembly } from '../../../hooks/useAssembly'
import { useAssemblyOperations } from '../../../hooks/useAssemblyOperations'
import { useGlobalSettings } from '../../../hooks/useGlobalSettings'
import { useTranslation } from '../../../hooks/useTranslation'
import { portalRef } from '../../../portalRefs'
import type { PocketItemSchema } from '../../../schemas/pocketItem'
import { getPocketItemIcon } from '../../../utils/getPocketItemIcon'
import { MiniButton } from '../../common/MiniButton'
import { SectionGroup } from '../../common/SectionGroup'
import { Tooltip } from '../../common/Tooltip'

type PocketItemsSectionProps = {
  pocketId: string
  items: readonly PocketItemSchema[]
}

export const PocketItemsSection: FC<PocketItemsSectionProps> = ({ pocketId, items }) => {
  const { t } = useTranslation()
  const { inferPocketItemType } = usePocketItemTemplates()
  const { assembly, accessor, isComputing, setEditingInputId } = useAssembly()
  const { insertPocketItem, removePocketItem } = useAssemblyOperations(assembly.id)

  const pocketItems = accessor.pocketItem.pocketItems()
  const hasPocketItems = pocketItems.length > 0

  const availableItems = useMemo<readonly PocketItemSchema[]>(() => {
    const itemIds = new Set(items.map((item) => item.id))
    return pocketItems.filter((item) => !itemIds.has(item.id))
  }, [items, pocketItems])

  const handleAddPocketItem = useCallback(
    ({ value }: MenuSelectionDetails): void => {
      setEditingInputId(undefined)
      insertPocketItem({ id: value, componentId: pocketId })
    },
    [insertPocketItem, pocketId, setEditingInputId],
  )

  const handleRemovePocketItem = useCallback(
    (itemId: string): void => {
      setEditingInputId(undefined)
      removePocketItem({ id: itemId, pocketId })
    },
    [pocketId, removePocketItem, setEditingInputId],
  )

  return (
    <SectionGroup.Section>
      <SectionGroup.SectionHeader
        rightAddon={
          <PocketItemsHeaderAddon
            availableItems={availableItems}
            hasPocketItems={hasPocketItems}
            isComputing={isComputing}
            onSelect={handleAddPocketItem}
          />
        }
      >
        {t.project.editors.sections.components.contents.itemIds.label}
      </SectionGroup.SectionHeader>
      <SectionGroup.SectionFullWidthContent>
        <HStack flexWrap="wrap" gap="2" minH="5">
          {items.length === 0 && (
            <Text textStyle="xs" color="fg.muted" textAlign="center" w="full" truncate>
              {hasPocketItems
                ? t.project.editors.sections.components.contents.noItemsAdded
                : t.project.editors.sections.components.contents.noItemsCreated}
            </Text>
          )}
          {items.map((item) => {
            const PocketItemIcon = getPocketItemIcon(inferPocketItemType(item))
            return (
              <Tag.Root key={item.id} size="md" maxW="full" minW="0">
                <Tag.StartElement>
                  <PocketItemIcon />
                </Tag.StartElement>
                <Tag.Label>{item.name}</Tag.Label>
                <Tag.EndElement>
                  <Tag.CloseTrigger
                    type="button"
                    disabled={isComputing}
                    title={t.project.editors.actions.common.delete}
                    onClick={() => handleRemovePocketItem(item.id)}
                  />
                </Tag.EndElement>
              </Tag.Root>
            )
          })}
        </HStack>
      </SectionGroup.SectionFullWidthContent>
    </SectionGroup.Section>
  )
}

type PocketItemsHeaderAddonProps = {
  availableItems: readonly PocketItemSchema[]
  hasPocketItems: boolean
  isComputing: boolean
  onSelect: (details: MenuSelectionDetails) => void
}

const PocketItemsHeaderAddon: FC<PocketItemsHeaderAddonProps> = ({
  availableItems,
  hasPocketItems,
  isComputing,
  onSelect,
}) => {
  const { t } = useTranslation()
  const { inferPocketItemType } = usePocketItemTemplates()
  const { settings } = useGlobalSettings()
  const hasAvailableItems = availableItems.length > 0
  const disabledTooltip = hasPocketItems
    ? t.project.editors.sections.components.contents.allItemsAddedTooltip
    : t.project.editors.sections.components.contents.noItemsCreatedTooltip

  return (
    <HStack gap="2">
      {!settings.view.pocketItemsVisible && (
        <Tooltip content={t.project.editors.sections.components.contents.itemsHidden.tooltip}>
          <HStack gap="1" color="fg.muted">
            <PiInfo />
            <Text textStyle="xs">{t.project.editors.sections.components.contents.itemsHidden.label}</Text>
          </HStack>
        </Tooltip>
      )}
      <Menu.Root size="sm" onSelect={onSelect}>
        <Tooltip disabled={hasAvailableItems} content={disabledTooltip}>
          <Box as="span" display="inline-flex" tabIndex={hasAvailableItems ? undefined : 0}>
            <Menu.Trigger asChild>
              <MiniButton
                disabled={!hasAvailableItems}
                readOnly={isComputing}
                pointerEvents={hasAvailableItems ? undefined : 'none'}
                size="xs"
                variant="ghost"
                _hover={{ bg: 'bg.emphasized' }}
                _expanded={{ bg: 'bg.emphasized' }}
              >
                <PiPlusCircle />
                {t.project.editors.sections.components.contents.addItem}
              </MiniButton>
            </Menu.Trigger>
          </Box>
        </Tooltip>
        <Portal container={portalRef}>
          <Menu.Positioner>
            <Menu.Content width="max-content">
              {availableItems.map((item) => {
                const PocketItemIcon = getPocketItemIcon(inferPocketItemType(item))
                return (
                  <Menu.Item disabled={isComputing} key={item.id} value={item.id}>
                    <PocketItemIcon />
                    <Menu.ItemText>{item.name}</Menu.ItemText>
                  </Menu.Item>
                )
              })}
            </Menu.Content>
          </Menu.Positioner>
        </Portal>
      </Menu.Root>
    </HStack>
  )
}
