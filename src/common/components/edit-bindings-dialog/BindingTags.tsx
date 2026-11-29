import { Box, HStack, Text } from '@chakra-ui/react'
import type { FC } from 'react'
import { PiLinkSimpleHorizontal, PiLinkSimpleHorizontalBreak, PiTrash, PiWarningCircle } from 'react-icons/pi'
import { useTranslation } from '../../hooks/useTranslation'
import type {
  BindingEditPlanSchema,
  BindingPropertyChangeSchema,
  BindingPropertyEffectSchema,
  CommonBindingPropertySchema,
} from '../../schemas/bindingEditing'
import type { BindingFieldInputSchema } from '../../schemas/factory'
import type { SubProjectSchema } from '../../schemas/subProject'
import type { TranslationSchema } from '../../translations/translationSchema'
import { accessors } from '../../utils/accessors'
import { isDefined } from '../../utils/isDefined'
import { getBindingFieldLabel } from '../binding-editors/bindingFieldUtils'
import { StatusTag, type StatusTagProps } from '../common/StatusTag'

type BindingTooltipSection = {
  title?: string
  items: string[]
}

type BindingTooltipDescription = {
  description: string
  sections: BindingTooltipSection[]
}

type BindingTagDescription = Omit<StatusTagProps, 'tooltip'> & {
  tooltip: BindingTooltipDescription
}

type BindingTagsProps = {
  property: CommonBindingPropertySchema
  change: BindingPropertyChangeSchema | undefined
  plan: BindingEditPlanSchema | undefined
  subProject: SubProjectSchema
}

export const BindingTags: FC<BindingTagsProps> = ({ property, change, plan, subProject }) => {
  const { t } = useTranslation()
  const changeTags = getBindingChangeTags(property, change, plan, subProject, t)
  const tags = [
    ...getBindingBlockerTags(property, subProject, t),
    ...(changeTags ?? getCurrentBindingTags(property, subProject, t)),
  ]

  if (tags.length === 0) {
    return null
  }

  return (
    <HStack gap="2" minW="0" width="full" flexWrap="nowrap">
      {tags.map((tag) => (
        <StatusTag key={tag.label} {...tag} tooltip={<BindingTooltipContent tooltip={tag.tooltip} />} />
      ))}
    </HStack>
  )
}

const getBoundFields = (property: CommonBindingPropertySchema): BindingFieldInputSchema[] =>
  property.fields.filter((input) =>
    property.bindings.some((binding) =>
      binding.fields.some((member) => member.modelId === input.modelId && member.field === input.field),
    ),
  )

const getCurrentBindingTags = (
  property: CommonBindingPropertySchema,
  subProject: SubProjectSchema,
  t: TranslationSchema,
): BindingTagDescription[] => {
  if (property.checked === false) {
    return []
  }

  const boundFields = getBoundFields(property)
  const unboundFields = property.fields.filter((field) => !boundFields.includes(field))
  const unboundSection: BindingTooltipSection = {
    title: t.dialogs.editBindings.unboundFields,
    items: getFieldLabels(unboundFields, subProject, t),
  }
  const sections: BindingTooltipSection[] = [
    ...property.bindings.map(
      (binding, index): BindingTooltipSection => ({
        title: t.dialogs.editBindings.bindingGroup(index + 1),
        items: getFieldLabels(binding.fields, subProject, t),
      }),
    ),
    ...(unboundFields.length > 0 ? [unboundSection] : []),
  ]

  if (property.checked === true) {
    return [
      {
        ...t.dialogs.editBindings.tags.common,
        colorPalette: 'blue',
        icon: PiLinkSimpleHorizontal,
        tooltip: { description: t.dialogs.editBindings.tags.common.tooltip, sections },
      },
    ]
  }

  const bindingsToOtherProperties = property.bindings.filter((binding) =>
    binding.fields.some((field) => field.field !== property.field),
  )
  if (bindingsToOtherProperties.length > 0) {
    return [
      {
        ...t.dialogs.editBindings.tags.otherProperty(bindingsToOtherProperties.length),
        colorPalette: 'blue',
        icon: PiLinkSimpleHorizontal,
        tooltip: {
          description: t.dialogs.editBindings.tags.otherProperty(bindingsToOtherProperties.length).tooltip,
          sections,
        },
      },
    ]
  }

  if (property.bindings.length > 1) {
    return [
      {
        ...t.dialogs.editBindings.tags.separate(property.bindings.length),
        colorPalette: 'blue',
        icon: PiLinkSimpleHorizontal,
        tooltip: { description: t.dialogs.editBindings.tags.separate(property.bindings.length).tooltip, sections },
      },
    ]
  }

  return [
    {
      ...t.dialogs.editBindings.tags.partial(boundFields.length, unboundFields.length),
      colorPalette: 'blue',
      icon: PiLinkSimpleHorizontal,
      tooltip: {
        description: t.dialogs.editBindings.tags.partial(boundFields.length, unboundFields.length).tooltip,
        sections,
      },
    },
  ]
}

const getBindingBlockerTags = (
  property: CommonBindingPropertySchema,
  subProject: SubProjectSchema,
  t: TranslationSchema,
): BindingTagDescription[] => {
  if (property.blockers.length === 0) {
    return []
  }

  const blockerSection: BindingTooltipSection = {
    items: property.blockers.flatMap((blocker) =>
      getFieldLabels(
        property.fields.filter((field) => field.modelId === blocker.model.id),
        subProject,
        t,
      ).map((label) => `${label}: ${t.dialogs.editBindings.blockReasons[blocker.autoReason]}`),
    ),
  }
  return [
    {
      ...t.dialogs.editBindings.tags.blockers(property.blockers.length),
      colorPalette: 'red',
      icon: PiWarningCircle,
      tooltip: {
        description: t.dialogs.editBindings.tags.blockers(property.blockers.length).tooltip,
        sections: [blockerSection],
      },
    },
  ]
}

const getBindingChangeTags = (
  property: CommonBindingPropertySchema,
  change: BindingPropertyChangeSchema | undefined,
  plan: BindingEditPlanSchema | undefined,
  subProject: SubProjectSchema,
  t: TranslationSchema,
): BindingTagDescription[] | undefined => {
  if (!isDefined(change) || !isDefined(plan) || property.blockers.length > 0) {
    return undefined
  }

  const effect = plan.effects.find((effect) => effect.field === property.field)

  switch (change.action) {
    case 'bind': {
      const created = plan.newBindings.find((binding) => binding.fields.some((field) => field.field === property.field))
      if (!isDefined(created)) {
        return undefined
      }
      const createdFieldsSection: BindingTooltipSection = {
        items: getFieldLabels(created.fields, subProject, t),
      }
      return [
        {
          ...t.dialogs.editBindings.tags.created(1),
          colorPalette: 'green',
          icon: PiLinkSimpleHorizontal,
          tooltip: {
            description: t.dialogs.editBindings.tags.created(1).tooltip,
            sections: [createdFieldsSection],
          },
        },
        ...getBindingDisconnectionTags(effect, subProject, t),
      ]
    }
    case 'unbind': {
      const disconnectedFields = getBoundFields(property).filter(
        (input) =>
          !Object.values(plan.bindings).some((binding) =>
            binding.fields.some((member) => member.modelId === input.modelId && member.field === input.field),
          ),
      )
      if (disconnectedFields.length === 0) {
        return undefined
      }
      const disconnectedFieldsSection: BindingTooltipSection = {
        items: getFieldLabels(disconnectedFields, subProject, t),
      }
      return [
        {
          ...t.dialogs.editBindings.tags.removed(disconnectedFields.length),
          colorPalette: 'red',
          icon: PiTrash,
          tooltip: {
            description: t.dialogs.editBindings.tags.removed(disconnectedFields.length).tooltip,
            sections: [disconnectedFieldsSection],
          },
        },
        ...getBindingDisconnectionTags(effect, subProject, t),
      ]
    }
  }
}

const getBindingDisconnectionTags = (
  effect: BindingPropertyEffectSchema | undefined,
  subProject: SubProjectSchema,
  t: TranslationSchema,
): BindingTagDescription[] => {
  if (!isDefined(effect)) {
    return []
  }
  const count = effect.externalDisconnections.length + effect.internalDisconnections.length
  if (count === 0) {
    return []
  }

  const externalSection: BindingTooltipSection = {
    title: t.dialogs.editBindings.externalDisconnections,
    items: getFieldLabels(effect.externalDisconnections, subProject, t),
  }
  const internalSection: BindingTooltipSection = {
    title: t.dialogs.editBindings.internalDisconnections,
    items: getFieldLabels(effect.internalDisconnections, subProject, t),
  }
  const sections: BindingTooltipSection[] = [externalSection, internalSection].filter(
    (section) => section.items.length > 0,
  )

  return [
    {
      ...t.dialogs.editBindings.tags.disconnections(count),
      colorPalette: 'orange',
      icon: PiLinkSimpleHorizontalBreak,
      tooltip: { description: t.dialogs.editBindings.tags.disconnections(count).tooltip, sections },
    },
  ]
}

const getFieldLabels = (
  fields: readonly BindingFieldInputSchema[],
  subProject: SubProjectSchema,
  t: TranslationSchema,
): string[] => {
  const accessor = accessors.subProject(subProject)
  return fields.flatMap((field): string[] => {
    const model = accessor.optional.binding.model(field)
    if (!isDefined(model)) {
      return []
    }
    return [`${model.name} → ${getBindingFieldLabel(field.field, t)}`]
  })
}

type BindingTooltipContentProps = {
  tooltip: BindingTooltipDescription
}

const BindingTooltipContent: FC<BindingTooltipContentProps> = ({ tooltip }) => (
  <Box>
    <Text>{tooltip.description}</Text>
    {tooltip.sections.map((section, index) => (
      <Box as="section" key={section.title ?? index} mt="3">
        {isDefined(section.title) && (
          <Text as="strong" display="block">
            {section.title}
          </Text>
        )}
        <Box as="ul" listStyleType="disc" ps="4">
          {section.items.map((item) => (
            <Box as="li" key={item}>
              {item}
            </Box>
          ))}
        </Box>
      </Box>
    ))}
  </Box>
)
