import {
  Combobox,
  HStack,
  Icon,
  InputGroup,
  Portal,
  Text,
  VStack,
  createListCollection,
  useFilter,
  type ComboboxValueChangeDetails,
  type ListCollection,
} from '@chakra-ui/react'
import { useCallback, useMemo, useState, type FC } from 'react'
import { PiArrowCounterClockwise, PiEmpty } from 'react-icons/pi'

import { pocketItemTemplates } from '../../data/pocketItemTemplates'
import { useOptionalAssembly } from '../../hooks/useOptionalAssembly'
import { usePocketItemTemplates } from '../../hooks/usePocketItemTemplates'
import { useTranslation } from '../../hooks/useTranslation'
import { portalRef } from '../../portalRefs'
import type { IssueSchema } from '../../schemas/issues'
import type {
  CataloguePocketItemTemplateIdSchema,
  TranslatedPocketItemTemplateSchema,
} from '../../schemas/pocketItemTemplate'
import { isDefined } from '../../utils/isDefined'
import { EditorIconButton } from './EditorIconButton'

type PocketItemTemplateComboboxProps = {
  value: CataloguePocketItemTemplateIdSchema | undefined
  issue: IssueSchema | undefined
  onChange: (itemId: CataloguePocketItemTemplateIdSchema) => void
  onReset?: () => void
  isResetEnabled: boolean
}

// Keep this catalogue visualization for the upcoming pocket item template picker.
export const PocketItemTemplateCombobox: FC<PocketItemTemplateComboboxProps> = ({
  isResetEnabled,
  issue,
  onChange,
  onReset,
  value,
}) => {
  const { isComputing, setEditingInputId } = useOptionalAssembly()
  const { t } = useTranslation()
  const [searchValue, setSearchValue] = useState<string>('')
  const { contains } = useFilter({ sensitivity: 'base' })
  const isInvalid = isDefined(issue) && issue.severity === 'error'

  const filter = useCallback(
    (item: TranslatedPocketItemTemplateSchema): boolean => {
      const dimensions = t.formatters.dimensions(
        t.formatters.number.max2(Math.round(item.width)),
        t.formatters.number.max2(Math.round(item.height)),
      )
      return contains(item.name, searchValue) || contains(item.id, searchValue) || contains(dimensions, searchValue)
    },
    [contains, searchValue, t],
  )
  const { filteredGroups, getIcon } = usePocketItemTemplates(filter)
  const selectedTemplate = isDefined(value) ? pocketItemTemplates[value] : undefined
  const selectedIcon = isDefined(selectedTemplate) ? getIcon(selectedTemplate) : PiEmpty

  const collection = useMemo<ListCollection<TranslatedPocketItemTemplateSchema>>(
    () =>
      createListCollection<TranslatedPocketItemTemplateSchema>({
        itemToString: (item) => item.name,
        itemToValue: (item) => item.id,
        items: filteredGroups.flatMap((group) => group.items),
      }),
    [filteredGroups],
  )

  const handleValueChange = useCallback(
    (details: ComboboxValueChangeDetails<TranslatedPocketItemTemplateSchema>): void => {
      const item = details.items[0]
      if (isDefined(item) && !isComputing) {
        setEditingInputId(undefined)
        onChange(item.id)
      }
    },
    [isComputing, onChange, setEditingInputId],
  )
  const handleInputValueChange = useCallback((details: Combobox.InputValueChangeDetails): void => {
    if (details.reason === 'input-change') {
      setSearchValue(details.inputValue)
    }
  }, [])
  const handleOpenChange = useCallback((details: Combobox.OpenChangeDetails): void => {
    if (!details.open) {
      setSearchValue('')
    }
  }, [])

  return (
    <Combobox.Root
      readOnly={isComputing}
      collection={collection}
      onInputValueChange={handleInputValueChange}
      onOpenChange={handleOpenChange}
      onValueChange={handleValueChange}
      openOnClick
      size="xs"
      value={isDefined(value) ? [value] : []}
      width="full"
    >
      <InputGroup
        startAddon={<Icon as={selectedIcon} />}
        startAddonProps={{ px: '1.5' }}
        endAddon={
          isDefined(onReset) ? (
            <EditorIconButton
              alignSelf="stretch"
              borderRadius="0"
              disabled={!isResetEnabled}
              readOnly={isComputing}
              height="auto"
              onClick={() => {
                setEditingInputId(undefined)
                onReset?.()
              }}
              size="xs"
              variant="plain"
            >
              <PiArrowCounterClockwise />
            </EditorIconButton>
          ) : undefined
        }
        endAddonProps={{ px: 0, size: 'xs' }}
        width="full"
      >
        <Combobox.Control width="full">
          <Combobox.Input
            aria-invalid={isInvalid}
            borderLeftRadius="0"
            borderRightRadius="0"
            placeholder={t.project.editors.controls.pocketItemCombobox.noItem}
          />
          <Combobox.IndicatorGroup>
            <Combobox.Trigger />
          </Combobox.IndicatorGroup>
        </Combobox.Control>
      </InputGroup>
      <Portal container={portalRef}>
        <Combobox.Positioner>
          <Combobox.Content>
            <Combobox.Empty>{t.project.editors.controls.pocketItemCombobox.noMatchingValues}</Combobox.Empty>
            <Combobox.List>
              {filteredGroups.map((group) => (
                <Combobox.ItemGroup key={group.id}>
                  <Combobox.ItemGroupLabel>{group.name}</Combobox.ItemGroupLabel>
                  {group.items.map((item) => (
                    <Combobox.Item item={item} key={item.id}>
                      <Icon as={getIcon(item)} flexShrink="0" />
                      <VStack flex="1" minWidth="0" align="stretch" gap="0">
                        <HStack justifyContent="space-between" gap="2" minWidth="0">
                          <Combobox.ItemText flex="1" minWidth="0" truncate>
                            {item.name}
                          </Combobox.ItemText>
                          <Combobox.ItemIndicator flexShrink="0" />
                        </HStack>
                        <HStack justifyContent="space-between" gap="2">
                          <Text color="fg.muted" fontSize="2xs" whiteSpace="nowrap">
                            {item.id}
                          </Text>
                          <Text color="fg.muted" fontSize="2xs" textAlign="right" whiteSpace="nowrap" flexShrink="0">
                            {t.formatters.dimensions(
                              t.formatters.number.max2(Math.round(item.width)),
                              t.formatters.number.max2(Math.round(item.height)),
                            )}
                          </Text>
                        </HStack>
                      </VStack>
                    </Combobox.Item>
                  ))}
                </Combobox.ItemGroup>
              ))}
            </Combobox.List>
          </Combobox.Content>
        </Combobox.Positioner>
      </Portal>
    </Combobox.Root>
  )
}
