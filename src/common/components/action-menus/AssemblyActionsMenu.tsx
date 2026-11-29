import { Box, IconButton, Menu, Portal, type IconButtonProps } from '@chakra-ui/react'
import { useCallback, type FC, type MouseEvent } from 'react'
import { PiDotsThreeVertical } from 'react-icons/pi'
import { useEditorContext } from '../../contexts/EditorContext'
import { useProject } from '../../hooks/useProject'
import { useProjectOperations } from '../../hooks/useProjectOperations'
import { portalRef } from '../../portalRefs'
import type { AssemblySchema } from '../../schemas/subProject'
import { isDefined } from '../../utils/isDefined'
import { ActionsMenuSection } from './ActionsMenuSection'
import { CloneMenuItem, DeleteMenuItem } from './CommonActionsMenuItems'

type AssemblyActionsMenuProps = {
  assembly: AssemblySchema
  size: IconButtonProps['size']
}

export const AssemblyActionsMenu: FC<AssemblyActionsMenuProps> = ({ assembly, size }) => {
  const { project } = useProject()
  const { subProject, navigateToProject, navigateToSubProject } = useEditorContext()
  const { cloneAssembly, deleteSubProject } = useProjectOperations()

  const handleClick = useCallback((event: MouseEvent<HTMLDivElement>): void => {
    event.stopPropagation()
  }, [])

  const handleClone = useCallback((): void => {
    cloneAssembly(assembly)
  }, [assembly, cloneAssembly])

  const handleDelete = useCallback((): void => {
    if (subProject?.id === assembly.id) {
      const index = project.subProjects.findIndex((candidate) => candidate.id === assembly.id)
      const nextSubProject = index === 0 ? project.subProjects[1] : project.subProjects[index - 1]
      if (isDefined(nextSubProject)) {
        navigateToSubProject(nextSubProject.id)
      } else {
        navigateToProject()
      }
    }
    deleteSubProject(assembly.id)
  }, [assembly.id, deleteSubProject, navigateToProject, navigateToSubProject, project.subProjects, subProject?.id])

  return (
    <Box onClick={handleClick}>
      <Menu.Root>
        <Menu.Trigger asChild>
          <IconButton size={size} variant="ghost">
            <PiDotsThreeVertical />
          </IconButton>
        </Menu.Trigger>
        <Portal container={portalRef}>
          <Menu.Positioner>
            <Menu.Content>
              <ActionsMenuSection>
                <CloneMenuItem onSelect={handleClone} />
                <DeleteMenuItem onSelect={handleDelete} />
              </ActionsMenuSection>
            </Menu.Content>
          </Menu.Positioner>
        </Portal>
      </Menu.Root>
    </Box>
  )
}
