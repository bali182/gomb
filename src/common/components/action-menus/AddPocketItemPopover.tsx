import {
  createListCollection,
  HStack,
  Icon,
  Input,
  Listbox,
  Popover,
  Portal,
  SegmentGroup,
  Separator,
  Text,
  useFilter,
  type ListCollection,
} from '@chakra-ui/react'
import { Fragment, useCallback, useMemo, useState, type ChangeEvent, type FC } from 'react'
import { PiPlusCircle } from 'react-icons/pi'
import { useAssembly } from '../../hooks/useAssembly'
import { useFilteredPocketItemTemplates } from '../../hooks/useFilteredPocketItemTemplates'
import { useGlobalSettings } from '../../hooks/useGlobalSettings'
import { useTranslation } from '../../hooks/useTranslation'
import { portalRef } from '../../portalRefs'
import { OrientationSchema } from '../../schemas/common'
import type { AddPocketItemParamsSchema } from '../../schemas/operations'
import type { TranslatedPocketItemTemplateSchema } from '../../schemas/pocketItemTemplate'
import { isDefined } from '../../utils/isDefined'
import { EditorSegmentGroup } from '../common/EditorSegmentGroup'
import { ResizableAccordionHeaderButton } from '../common/resizable-accordion/ResizableAccordionHeaderButtons'
import { PocketItemOrientationLandscapeIcon } from '../icons/PocketItemOrientationLandscapeIcon'
import { PocketItemOrientationPortraitIcon } from '../icons/PocketItemOrientationPortraitIcon'

type AddPocketItemPopoverProps = {
  onAdd: (params: AddPocketItemParamsSchema) => void
}

export const AddPocketItemPopover: FC<AddPocketItemPopoverProps> = ({ onAdd }) => {
  const { isComputing } = useAssembly()
  const { settings, setEditSettings } = useGlobalSettings()
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)
  const [searchValue, setSearchValue] = useState('')
  const { contains } = useFilter({ sensitivity: 'base' })
  const { pocketItemOrientation } = settings.edit
  const portrait = pocketItemOrientation === 'portrait'
  const filter = useCallback(
    (item: TranslatedPocketItemTemplateSchema): boolean =>
      contains(item.name, searchValue) || contains(item.id, searchValue),
    [contains, searchValue],
  )
  const { filteredGroups, getIcon } = useFilteredPocketItemTemplates(filter)
  const collection = useMemo<ListCollection<TranslatedPocketItemTemplateSchema>>(
    () =>
      createListCollection<TranslatedPocketItemTemplateSchema>({
        itemToString: (item) => item.name,
        itemToValue: (item) => item.id,
        items: filteredGroups.flatMap((group) => group.items),
      }),
    [filteredGroups],
  )

  const handleOpenChange = useCallback((details: Popover.OpenChangeDetails): void => {
    setOpen(details.open)
    if (!details.open) {
      setSearchValue('')
    }
  }, [])

  const handleSearchChange = useCallback((event: ChangeEvent<HTMLInputElement>): void => {
    setSearchValue(event.currentTarget.value)
  }, [])

  const handleOrientationChange = useCallback(
    (details: SegmentGroup.ValueChangeDetails): void => {
      setEditSettings({ pocketItemOrientation: details.value as OrientationSchema })
    },
    [setEditSettings],
  )

  const handleValueChange = useCallback(
    (details: Listbox.ValueChangeDetails<TranslatedPocketItemTemplateSchema>): void => {
      const template = details.items[0]
      if (!isDefined(template) || isComputing) {
        return
      }
      onAdd({ template, orientation: pocketItemOrientation })
      setOpen(false)
      setSearchValue('')
    },
    [isComputing, onAdd, pocketItemOrientation],
  )

  return (
    <Popover.Root open={open} onOpenChange={handleOpenChange} size="xs" unmountOnExit>
      <Popover.Trigger asChild>
        <ResizableAccordionHeaderButton disabled={isComputing}>
          <Icon as={PiPlusCircle} size="sm" />
          {t.project.editors.actions.pocketItems.add}
        </ResizableAccordionHeaderButton>
      </Popover.Trigger>
      <Portal container={portalRef}>
        <Popover.Positioner>
          <Popover.Content>
            <Popover.Title srOnly>{t.project.editors.actions.pocketItems.add}</Popover.Title>
            <Listbox.Root
              collection={collection}
              value={[]}
              onValueChange={handleValueChange}
              disabled={isComputing}
              gap="0"
            >
              <Popover.Header pb="3">
                <Listbox.Input asChild autoHighlight>
                  <Input
                    size="xs"
                    placeholder={t.project.editors.actions.pocketItems.searchTemplates}
                    value={searchValue}
                    onChange={handleSearchChange}
                  />
                </Listbox.Input>
              </Popover.Header>
              <Listbox.Content h="64" borderWidth="0" p="0" gap="0">
                <Listbox.Empty>{t.project.editors.controls.pocketItemCombobox.noMatchingValues}</Listbox.Empty>
                {filteredGroups.map((group) => {
                  const items = group.items.map((item) => (
                    <Listbox.Item
                      key={item.id}
                      item={item}
                      borderRadius="0"
                      px="3"
                      cursor="default"
                      _highlighted={{ bg: 'bg.emphasized/60', outline: 'none' }}
                    >
                      <Icon as={getIcon(item)} size="sm" flexShrink="0" />
                      <Listbox.ItemText truncate>{item.name}</Listbox.ItemText>
                      {item.id !== 'custom' && (
                        <>
                          <Text color="fg.muted" fontSize="xs" whiteSpace="nowrap">
                            {item.id}
                          </Text>
                          <Text color="fg.muted" fontSize="xs" whiteSpace="nowrap">
                            {t.formatters.dimensions(
                              t.formatters.number.max2(portrait ? item.height : item.width),
                              t.formatters.number.max2(portrait ? item.width : item.height),
                            )}
                          </Text>
                        </>
                      )}
                    </Listbox.Item>
                  ))
                  if (!isDefined(group.name)) {
                    return <Fragment key={group.id}>{items}</Fragment>
                  }
                  return (
                    <Listbox.ItemGroup key={group.id} mt="0">
                      <Listbox.ItemGroupLabel px="3">{group.name}</Listbox.ItemGroupLabel>
                      {items}
                    </Listbox.ItemGroup>
                  )
                })}
              </Listbox.Content>
              <Separator w="full" />
              <Popover.Footer pt="3" bg="bg.subtle" borderBottomRadius="l3">
                <EditorSegmentGroup
                  value={pocketItemOrientation}
                  onValueChange={handleOrientationChange}
                  w="full"
                  size="sm"
                >
                  <SegmentGroup.Indicator />
                  <SegmentGroup.Item value="landscape" w="1/2">
                    <SegmentGroup.ItemHiddenInput />
                    <SegmentGroup.ItemText asChild>
                      <HStack>
                        <Icon as={PocketItemOrientationLandscapeIcon} size="sm" />
                        {t.project.editors.enums.components.itemOrientation.landscape}
                      </HStack>
                    </SegmentGroup.ItemText>
                  </SegmentGroup.Item>
                  <SegmentGroup.Item value="portrait" w="1/2">
                    <SegmentGroup.ItemHiddenInput />
                    <SegmentGroup.ItemText asChild>
                      <HStack>
                        <Icon as={PocketItemOrientationPortraitIcon} size="sm" />
                        {t.project.editors.enums.components.itemOrientation.portrait}
                      </HStack>
                    </SegmentGroup.ItemText>
                  </SegmentGroup.Item>
                </EditorSegmentGroup>
              </Popover.Footer>
            </Listbox.Root>
          </Popover.Content>
        </Popover.Positioner>
      </Portal>
    </Popover.Root>
  )
}
