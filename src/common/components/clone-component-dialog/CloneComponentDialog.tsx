import { Accordion, Box, Grid, Text } from '@chakra-ui/react'
import { useCallback, useMemo, useState, type FC } from 'react'
import { useAssembly } from '../../hooks/useAssembly'
import { useAssemblyOperations } from '../../hooks/useAssemblyOperations'
import { useTranslation } from '../../hooks/useTranslation'
import { cloneActionOrder } from '../../operations/assembly/utils/cloneComponentActions'
import {
  createCloneComponentParams,
  getCloneComponentSelection,
  normalizeCloneComponentParams,
  type CloneComponentSelection,
} from '../../operations/assembly/utils/cloneComponentSelection'
import type { ComponentSchema } from '../../schemas/components'
import type {
  CloneActionSchema,
  CloneComponentParamsSchema,
  CloneRelatedModelSchema,
  CloneSectionKey,
} from '../../schemas/operations'
import { EditDialog } from '../EditDialog'
import { CloneSectionContent } from './CloneSectionContent'
import { useCloneComponentSections } from './useCloneComponentSections'

type CloneComponentDialogProps = {
  component: ComponentSchema
  isOpen: boolean
  onOpenChange: (isOpen: boolean) => void
}

const cloneDialogColumns = 'minmax(0, 1fr) repeat(3, 7rem)'

export const CloneComponentDialog: FC<CloneComponentDialogProps> = ({ component, isOpen, onOpenChange }) => {
  const { t } = useTranslation()
  const { assembly, accessor } = useAssembly()
  const { cloneComponent } = useAssemblyOperations(assembly.id)
  const [initialParams] = useState<CloneComponentParamsSchema>(() => createCloneComponentParams(assembly, component.id))
  const [params, setParams] = useState<CloneComponentParamsSchema>(initialParams)
  const [expanded, setExpanded] = useState<string[]>([])

  const selection = useMemo<CloneComponentSelection>(
    () => getCloneComponentSelection(assembly, params),
    [assembly, params],
  )

  const sections = useCloneComponentSections(accessor, params, selection)

  const resetDraft = useCallback((): void => {
    setParams(initialParams)
    setExpanded([])
  }, [initialParams])

  const handleSubmit = useCallback((): void => {
    cloneComponent(normalizeCloneComponentParams(assembly, params))
    onOpenChange(false)
  }, [cloneComponent, assembly, params, onOpenChange])

  const handleChange = useCallback(
    (key: CloneSectionKey, ids: string[], action: CloneActionSchema): void => {
      setParams((previous: CloneComponentParamsSchema): CloneComponentParamsSchema => {
        const values: Record<string, CloneRelatedModelSchema> = { ...previous[key] }
        for (const id of ids) {
          values[id] = { action }
        }
        return normalizeCloneComponentParams(assembly, {
          ...previous,
          [key]: values,
        })
      })
    },
    [assembly],
  )

  const handleHeaderChange = useCallback(
    (key: CloneSectionKey, ids: string[], action: CloneActionSchema): void => {
      handleChange(key, key === 'children' && action === 'clone' ? Object.keys(params.children) : ids, action)
    },
    [handleChange, params.children],
  )

  return (
    <EditDialog
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      onResetData={resetDraft}
      onSubmit={handleSubmit}
      canSubmit={selection.valid}
      title={t.dialogs.cloneComponent.title}
      submit={t.dialogs.cloneComponent.positiveAction}
      size="xl"
    >
      <Box px="6">
        <Accordion.Root
          variant="enclosed"
          multiple
          collapsible
          value={expanded}
          onValueChange={(details) => setExpanded(details.value)}
        >
          <Grid gridTemplateColumns={cloneDialogColumns} py="2" textStyle="xs" color="fg.muted">
            <Box />
            {cloneActionOrder.map((action) => (
              <Text key={action} fontSize="sm" textAlign="center">
                {t.dialogs.cloneComponent.actions[action]}
              </Text>
            ))}
          </Grid>
          {sections.map((section) => (
            <CloneSectionContent
              key={section.key}
              section={section}
              columns={cloneDialogColumns}
              onChange={handleChange}
              onHeaderChange={handleHeaderChange}
            />
          ))}
        </Accordion.Root>
      </Box>
    </EditDialog>
  )
}
