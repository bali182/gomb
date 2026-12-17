import { HStack, Tag, Text } from '@chakra-ui/react'
import { useCallback, type FC } from 'react'
import { PiInfo } from 'react-icons/pi'
import { useAssembly } from '../../../hooks/useAssembly'
import { useAssemblyOperations } from '../../../hooks/useAssemblyOperations'
import { useGlobalSettings } from '../../../hooks/useGlobalSettings'
import { useTranslation } from '../../../hooks/useTranslation'
import type { PocketItemSchema } from '../../../schemas/pocketItem'
import { getModelIconByType } from '../../../utils/getModelIcon'
import { SectionGroup } from '../../common/SectionGroup'
import { Tooltip } from '../../common/Tooltip'

type PocketItemsSectionProps = {
  pocketId: string
  items: readonly PocketItemSchema[]
}

export const PocketItemsSection: FC<PocketItemsSectionProps> = ({ pocketId, items }) => {
  const { t } = useTranslation()
  const { settings } = useGlobalSettings()
  const { assembly, isComputing, setEditingInputId } = useAssembly()
  const { removePocketItem } = useAssemblyOperations(assembly.id)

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
          !settings.view.pocketItemsVisible && (
            <Tooltip content={t.project.editors.sections.components.contents.itemsHidden.tooltip}>
              <HStack gap="1" color="fg.muted">
                <PiInfo />
                <Text textStyle="xs">{t.project.editors.sections.components.contents.itemsHidden.label}</Text>
              </HStack>
            </Tooltip>
          )
        }
      >
        {t.project.editors.sections.components.contents.itemIds.label}
      </SectionGroup.SectionHeader>
      <SectionGroup.SectionFullWidthContent>
        <HStack flexWrap="wrap" gap="2">
          {items.map((item) => (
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
          ))}
        </HStack>
      </SectionGroup.SectionFullWidthContent>
    </SectionGroup.Section>
  )
}

const PocketItemIcon = getModelIconByType('pocket-item')
