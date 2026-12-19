import { Accordion, Box } from '@chakra-ui/react'
import { useCallback, useMemo, useState, type FC } from 'react'
import { useAssembly } from '../../hooks/useAssembly'
import { useAssemblyOperations } from '../../hooks/useAssemblyOperations'
import { useTranslation } from '../../hooks/useTranslation'
import {
  createCloneComponentParams,
  getCloneComponentSelection,
  normalizeCloneComponentParams,
  type CloneComponentSelection,
} from '../../operations/assembly/utils/cloneComponentSelection'
import type { ComponentSchema } from '../../schemas/components'
import type { CloneComponentParamsSchema } from '../../schemas/operations'
import { EditDialog } from '../EditDialog'
import { CloneSectionContent } from './CloneSectionContent'
import type { CloneAction, CloneSectionKey } from './types'
import { useCloneComponentSections } from './useCloneComponentSections'

type CloneComponentDialogProps = {
  component: ComponentSchema
  isOpen: boolean
  onOpenChange: (isOpen: boolean) => void
}

export const CloneComponentDialog: FC<CloneComponentDialogProps> = ({ component, isOpen, onOpenChange }) => {
  const { t } = useTranslation()
  const { assembly } = useAssembly()
  const { cloneComponent } = useAssemblyOperations(assembly.id)
  const [initialParams] = useState<CloneComponentParamsSchema>(() => createCloneComponentParams(assembly, component.id))
  const [params, setParams] = useState<CloneComponentParamsSchema>(initialParams)
  const [expanded, setExpanded] = useState<string[]>([])

  const selection = useMemo<CloneComponentSelection>(
    () => getCloneComponentSelection(assembly, params),
    [assembly, params],
  )

  const sections = useCloneComponentSections(assembly, params, selection)

  const resetDraft = useCallback((): void => {
    setParams(initialParams)
    setExpanded([])
  }, [initialParams])

  const handleSubmit = useCallback((): void => {
    cloneComponent(normalizeCloneComponentParams(assembly, params))
    onOpenChange(false)
  }, [cloneComponent, assembly, params, onOpenChange])

  const handleChange = useCallback(
    (key: CloneSectionKey, ids: string[], action: CloneAction): void => {
      setParams((previous: CloneComponentParamsSchema): CloneComponentParamsSchema => {
        const values: Record<string, { action: CloneAction }> = { ...previous[key] }
        for (const id of ids) {
          values[id] = { action }
        }
        return normalizeCloneComponentParams(assembly, {
          ...previous,
          [key]: values,
        } as CloneComponentParamsSchema)
      })
    },
    [assembly],
  )

  const handleHeaderChange = useCallback(
    (key: CloneSectionKey, ids: string[], action: CloneAction): void => {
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
          {sections.map((section) => (
            <CloneSectionContent
              key={section.key}
              section={section}
              onChange={handleChange}
              onHeaderChange={handleHeaderChange}
            />
          ))}
        </Accordion.Root>
      </Box>
    </EditDialog>
  )
}
