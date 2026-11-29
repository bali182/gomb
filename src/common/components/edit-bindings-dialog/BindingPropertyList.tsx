import { Box, Button, Checkbox, Icon, Text, VStack } from '@chakra-ui/react'
import { useCallback, type FC, type MouseEvent } from 'react'
import { PiArrowCounterClockwise } from 'react-icons/pi'
import { useTranslation } from '../../hooks/useTranslation'
import type {
  BindingEditPlanSchema,
  BindingPropertyActionSchema,
  BindingPropertyChangeSchema,
  CommonBindingPropertySchema,
} from '../../schemas/bindingEditing'
import type { BindingFieldNameSchema } from '../../schemas/bindings'
import type { SubProjectSchema } from '../../schemas/subProject'
import { isDefined } from '../../utils/isDefined'
import { getBindingFieldLabel } from '../binding-editors/bindingFieldUtils'
import { getBindingFieldIcon } from '../binding-editors/getBindingFieldIcon'
import { Tooltip } from '../common/Tooltip'
import { BindingTags } from './BindingTags'

type BindingPropertyListProps = {
  properties: CommonBindingPropertySchema[]
  changes: BindingPropertyChangeSchema[]
  plan: BindingEditPlanSchema | undefined
  subProject: SubProjectSchema
  onSelectionChange: (field: BindingFieldNameSchema, action: BindingPropertyActionSchema) => void
  onReset: (field: BindingFieldNameSchema) => void
}

export const BindingPropertyList: FC<BindingPropertyListProps> = ({ properties, changes, ...props }) => {
  const { t } = useTranslation()
  return (
    <VStack align="stretch" gap="3">
      <Text fontWeight="semibold">{t.dialogs.editBindings.commonProperties}</Text>
      {properties.map((property) => (
        <BindingPropertyItem
          key={property.field}
          property={property}
          change={changes.find((change) => change.field === property.field)}
          {...props}
        />
      ))}
    </VStack>
  )
}

type BindingPropertyItemProps = {
  property: CommonBindingPropertySchema
  change: BindingPropertyChangeSchema | undefined
  plan: BindingEditPlanSchema | undefined
  subProject: SubProjectSchema
  onSelectionChange: (field: BindingFieldNameSchema, action: BindingPropertyActionSchema) => void
  onReset: (field: BindingFieldNameSchema) => void
}

const BindingPropertyItem: FC<BindingPropertyItemProps> = ({
  property,
  change,
  plan,
  subProject,
  onSelectionChange,
  onReset,
}) => {
  const { t } = useTranslation()
  const disabled = property.blockers.length > 0
  const modified = isDefined(change)
  const checked = isDefined(change) ? change.action === 'bind' : property.checked

  const handleCheckedChange = useCallback(
    (details: Checkbox.CheckedChangeDetails): void => {
      onSelectionChange(property.field, details.checked === true ? 'bind' : 'unbind')
    },
    [onSelectionChange, property.field],
  )

  const handleReset = useCallback((): void => onReset(property.field), [onReset, property.field])

  const handleCardClick = useCallback(
    (event: MouseEvent<HTMLDivElement>): void => {
      if (disabled || event.target !== event.currentTarget) {
        return
      }
      onSelectionChange(property.field, checked === true ? 'unbind' : 'bind')
    },
    [disabled, checked, property.field, onSelectionChange],
  )

  return (
    <Box
      position="relative"
      display="flex"
      alignItems="center"
      gap="2"
      minHeight="16"
      minW="0"
      borderWidth="1px"
      borderRadius="md"
      py="1"
      px="2"
      cursor={disabled ? 'not-allowed' : 'checkbox'}
      onClick={handleCardClick}
      _hover={disabled ? undefined : { bg: 'bg.muted' }}
    >
      <Checkbox.Root
        checked={checked}
        disabled={disabled}
        onCheckedChange={handleCheckedChange}
        display="contents"
        cursor="inherit"
      >
        <Checkbox.HiddenInput />
        <VStack flex="1" align="stretch" gap="1.5" minW="0" cursor="inherit">
          <Checkbox.Label
            display="flex"
            alignItems="center"
            gap="2"
            flex="1"
            minW="0"
            cursor="inherit"
            _disabled={{ opacity: 0.5 }}
          >
            <Icon as={getBindingFieldIcon(property.field)} size="sm" flexShrink="0" cursor="inherit" />
            <Text as="span" truncate cursor="inherit">
              {getBindingFieldLabel(property.field, t)}
            </Text>
          </Checkbox.Label>
          <BindingTags property={property} change={change} plan={plan} subProject={subProject} />
        </VStack>
        <Checkbox.Control order="2" flexShrink="0">
          <Checkbox.Indicator cursor="inherit" />
        </Checkbox.Control>
      </Checkbox.Root>
      <Tooltip content={t.dialogs.editBindings.resetExplanation}>
        <Button
          variant="ghost"
          size="2xs"
          order="1"
          visibility={modified ? 'visible' : 'hidden'}
          tabIndex={modified ? 0 : -1}
          disabled={disabled || !modified}
          onClick={handleReset}
        >
          <PiArrowCounterClockwise /> {t.dialogs.editBindings.reset}
        </Button>
      </Tooltip>
    </Box>
  )
}
