import { Box, Text, VStack } from '@chakra-ui/react'
import { useCallback, type FC } from 'react'
import { PiLinkSimpleHorizontal } from 'react-icons/pi'
import { useAssembly } from '../../hooks/useAssembly'
import { useAssemblyOperations } from '../../hooks/useAssemblyOperations'
import { useTranslation } from '../../hooks/useTranslation'
import type { BindingSchema } from '../../schemas/bindings'
import type { BindingFieldInputSchema } from '../../schemas/factory'
import { BindingActionsMenu } from '../action-menus/BindingActionsMenu'
import { FloatingEditor } from '../common/FloatingEditor'
import { FloatingEditorHeader } from '../common/FloatingEditorHeader'
import { BindingFieldAdder } from './BindingFieldAdder'
import { BindingFieldList } from './BindingFieldList'
import { getBindingLabel } from './bindingFieldUtils'

type BindingFloatingEditorProps = {
  binding: BindingSchema
  anchorElement: Element
  onClose: () => void
}
export const BindingFloatingEditor: FC<BindingFloatingEditorProps> = ({ binding, anchorElement, onClose }) => {
  const { assembly } = useAssembly()
  const { addBindingFields } = useAssemblyOperations(assembly.id)
  const { t } = useTranslation()
  const handleAddField = useCallback(
    (field: BindingFieldInputSchema): void => {
      addBindingFields({ bindingId: binding.id, fields: [field] })
    },
    [addBindingFields, binding.id],
  )

  return (
    <FloatingEditor anchorElement={anchorElement} onClose={onClose} positioning="to-tree" maxHeight="80dvh">
      <FloatingEditorHeader
        icon={<PiLinkSimpleHorizontal />}
        menu={<BindingActionsMenu binding={binding} size="xs" onDelete={onClose} />}
        title={
          <Text fontWeight="bold" textStyle="sm" truncate>
            {getBindingLabel(binding, t)}
          </Text>
        }
      />
      <VStack align="stretch" gap="3" p="4" minH="0" overflow="hidden">
        <Box minH="0" overflowY="auto">
          <BindingFieldList binding={binding} />
        </Box>
        <Box flexShrink="0">
          <BindingFieldAdder
            autoFocus
            key={binding.id}
            binding={binding}
            title={t.project.editors.sections.bindings.addFields.title}
            onAdd={handleAddField}
          />
        </Box>
      </VStack>
    </FloatingEditor>
  )
}
