import { Tabs } from '@chakra-ui/react'
import { useCallback, type FC, type ReactNode } from 'react'
import { PiPlus, PiWalletDuotone } from 'react-icons/pi'
import { useEditorContext } from '../contexts/EditorContext'
import { useProject } from '../hooks/useProject'
import { useProjectOperations } from '../hooks/useProjectOperations'
import { useTranslation } from '../hooks/useTranslation'
import type { AssemblySchema, PatternSchema } from '../schemas/subProject'
import { accessors } from '../utils/accessors'
import { AssemblyActionsMenu } from './action-menus/AssemblyActionsMenu'
import { EditorIconButton } from './common/EditorIconButton'

export const EditorSubProjectTabs: FC = () => {
  const { project } = useProject()
  const { createAssembly } = useProjectOperations()
  const { navigateToSubProject, subProject, isComputing, setEditingInputId } = useEditorContext()

  const handleCreateAssembly = useCallback((): void => {
    setEditingInputId(undefined)
    const assembly = createAssembly()
    navigateToSubProject(assembly.id)
  }, [createAssembly, navigateToSubProject, setEditingInputId])

  return (
    <Tabs.Root size="sm" value={subProject?.id} variant="subtle" width="100%">
      <Tabs.List _before={{ borderBottomColor: 'bg.panel' }} alignItems="center">
        {project.subProjects.map((subProject) => {
          switch (subProject.type) {
            case 'assembly':
              return <AssemblySubProjectTab key={subProject.id} assembly={subProject} onSelect={navigateToSubProject} />
            case 'pattern':
              return <PatternSubProjectTab key={subProject.id} pattern={subProject} onSelect={navigateToSubProject} />
          }
        })}
        <EditorIconButton readOnly={isComputing} size="xs" variant="ghost" ml="2" onClick={handleCreateAssembly}>
          <PiPlus />
        </EditorIconButton>
      </Tabs.List>
    </Tabs.Root>
  )
}

type AssemblySubProjectTabProps = {
  assembly: AssemblySchema
  onSelect: (subProjectId: string) => void
}

const AssemblySubProjectTab: FC<AssemblySubProjectTabProps> = ({ assembly, onSelect }) => {
  const rootPanel = accessors.assembly(assembly).component.rootPanel()
  return (
    <SubProjectTab
      subProjectId={assembly.id}
      onSelect={onSelect}
      icon={<PiWalletDuotone />}
      title={rootPanel.name}
      actions={<AssemblyActionsMenu size="2xs" assembly={assembly} />}
    />
  )
}

type PatternSubProjectTabProps = {
  pattern: PatternSchema
  onSelect: (subProjectId: string) => void
}

const PatternSubProjectTab: FC<PatternSubProjectTabProps> = ({ pattern, onSelect }) => {
  const { t } = useTranslation()
  return <SubProjectTab subProjectId={pattern.id} onSelect={onSelect} title={t.project.subProjectTypes.pattern} />
}

type SubProjectTabProps = {
  subProjectId: string
  onSelect: (subProjectId: string) => void
  icon?: ReactNode
  title: string
  actions?: ReactNode
}

const SubProjectTab: FC<SubProjectTabProps> = ({ subProjectId, onSelect, icon, title, actions }) => {
  const handleSelect = useCallback((): void => {
    onSelect(subProjectId)
  }, [onSelect, subProjectId])
  return (
    <Tabs.Trigger
      as="div"
      _selected={{ bg: { _dark: 'gray.700', base: 'gray.300' } }}
      onClick={handleSelect}
      pr="2"
      value={subProjectId}
      borderRadius="0"
    >
      {icon}
      {title}
      {actions}
    </Tabs.Trigger>
  )
}
