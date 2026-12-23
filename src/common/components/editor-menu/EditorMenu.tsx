import { Button, Card, HStack, IconButton, Popover, Separator, Text } from '@chakra-ui/react'
import { useCallback, type FC, type ReactElement } from 'react'
import { PiCaretLeft, PiWalletDuotone } from 'react-icons/pi'
import { useEditorContext } from '../../contexts/EditorContext'
import { useEditableProject } from '../../hooks/useEditableProject'
import type { ProjectReferenceSchema } from '../../schemas/project'
import { ProjectSettingsFloatingEditor } from '../project-settings-editors/ProjectSettingsFloatingEditor'

export type EditorMenuProps = {
  menu: ReactElement
  projects: readonly ProjectReferenceSchema[]
}

export const EditorMenu: FC<EditorMenuProps> = ({ menu, projects }) => {
  const { project, editableProject, setProject, validationIssues } = useEditableProject(projects)
  const { navigateToProjects } = useEditorContext()
  const handleNavigateToProjects = useCallback((): void => {
    navigateToProjects()
  }, [navigateToProjects])

  // Standard outside dismissal also works when a toolbar menu suppresses mouseup.
  return (
    <Popover.Root lazyMount unmountOnExit positioning={projectEditorPositioning}>
      <Card.Root maxWidth="100%" minWidth="0" width="fit-content">
        <Card.Body padding="2" flexDirection="row" alignItems="center">
          <IconButton onClick={handleNavigateToProjects} size="sm" variant="ghost" mr="1" borderRadius="full">
            <PiCaretLeft />
          </IconButton>
          <Popover.Trigger asChild>
            <Button gap="1" minW="0" px="1" size="sm" variant="ghost">
              <PiWalletDuotone />
              <Text truncate>{project.name}</Text>
            </Button>
          </Popover.Trigger>
          <Separator orientation="vertical" height="5" ml="3" mr="3" />
          <HStack gap="1">{menu}</HStack>
        </Card.Body>
      </Card.Root>
      <ProjectSettingsFloatingEditor
        project={project}
        editable={editableProject}
        issues={validationIssues}
        onChange={setProject}
      />
    </Popover.Root>
  )
}

const projectEditorPositioning: Popover.RootProps['positioning'] = {
  placement: 'bottom-start',
  strategy: 'fixed',
  gutter: 10,
  overflowPadding: 8,
  arrowPadding: 14,
}
