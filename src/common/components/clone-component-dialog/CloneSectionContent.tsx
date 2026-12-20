import { Accordion, RadioGroup, Text, VisuallyHidden } from '@chakra-ui/react'
import type { FC } from 'react'
import { cloneActionOrder } from '../../operations/assembly/utils/cloneComponentActions'
import type { CloneActionSchema, CloneSectionKey } from '../../schemas/operations'
import { isDefined } from '../../utils/isDefined'
import { Tooltip } from '../common/Tooltip'
import { CloneSelectionRow } from './CloneSelectionRow'
import type { CloneSection } from './types'

type CloneSectionContentProps = {
  section: CloneSection
  columns: string
  onChange: (key: CloneSectionKey, ids: string[], action: CloneActionSchema) => void
  onHeaderChange: (key: CloneSectionKey, ids: string[], action: CloneActionSchema) => void
}

export const CloneSectionContent: FC<CloneSectionContentProps> = ({ section, columns, onChange, onHeaderChange }) => {
  return (
    <Accordion.Item value={section.key} disabled={section.rows.length === 0}>
      <RadioGroup.Root
        value={section.headerValue}
        onValueChange={(details) => {
          const option = section.headerOptions.find((candidate) => candidate.value === details.value)
          if (isDefined(option) && !option.disabled) {
            onHeaderChange(section.key, option.targetIds, option.value)
          }
        }}
        display="grid"
        gridTemplateColumns={columns}
        gap="0"
        alignItems="stretch"
      >
        <Accordion.ItemTrigger minW="0" px="3" py="3" gap="2">
          <Accordion.ItemIndicator />
          <RadioGroup.Label asChild>
            <Text fontWeight="semibold">{section.title}</Text>
          </RadioGroup.Label>
        </Accordion.ItemTrigger>
        {cloneActionOrder.map((action) => {
          const option = section.headerOptions.find((candidate) => candidate.value === action)
          if (!isDefined(option)) {
            return (
              <Text key={action} aria-hidden="true" color="fg.muted" alignSelf="center" textAlign="center">
                -
              </Text>
            )
          }
          return (
            <Tooltip key={action} content={option.translation.headerTooltip}>
              <RadioGroup.Item
                value={option.value}
                disabled={option.disabled}
                justifyContent="center"
                alignItems="center"
                m="0"
                minH="12"
                cursor="pointer"
                _hover={{ bg: 'bg.muted' }}
                _disabled={{ cursor: 'default', opacity: 0.5 }}
                _focusWithin={{ outline: '2px solid', outlineColor: 'colorPalette.focusRing', outlineOffset: '-2px' }}
              >
                <RadioGroup.ItemHiddenInput />
                <RadioGroup.ItemText asChild>
                  <VisuallyHidden>{option.label}</VisuallyHidden>
                </RadioGroup.ItemText>
                <RadioGroup.ItemIndicator _disabled={{ opacity: 1 }} />
              </RadioGroup.Item>
            </Tooltip>
          )
        })}
      </RadioGroup.Root>
      <Accordion.ItemContent px="0">
        <Accordion.ItemBody p="0">
          {section.rows.map((row) => (
            <CloneSelectionRow
              key={row.id}
              row={row}
              options={section.options}
              columns={columns}
              showPath={section.showPath}
              onChange={(action) => onChange(section.key, [row.id], action)}
            />
          ))}
        </Accordion.ItemBody>
      </Accordion.ItemContent>
    </Accordion.Item>
  )
}
