import { Box, IconButton, IconButtonProps, Menu, Portal } from '@chakra-ui/react'
import { useCallback, useMemo, type FC, type MouseEvent } from 'react'
import { PiDotsThreeVertical } from 'react-icons/pi'
import { useAssemblyTree } from '../../contexts/AssemblyTreeContext'
import { useDrawAreaContext } from '../../contexts/DrawAreaContext'
import { useEditorContext } from '../../contexts/EditorContext'
import { useEditorDialogsContext } from '../../contexts/EditorDialogsContext'
import { useAssemblyDrawArea } from '../../hooks/useAssemblyDrawArea'
import { useAssemblyOperations } from '../../hooks/useAssemblyOperations'
import { useGlobalSettings } from '../../hooks/useGlobalSettings'
import { useOptionalSubProject } from '../../hooks/useOptionalSubProject'
import { useProject } from '../../hooks/useProject'
import { useProjectOperations } from '../../hooks/useProjectOperations'
import { useTranslation } from '../../hooks/useTranslation'
import { exportComponentPng } from '../../logic/exports/exportComponentPng'
import {
  canAddChild,
  canAddHole,
  canAddStitchLine,
  canCloneComponent,
  canDeleteComponent,
  getComponentStitchLineTypes,
} from '../../operations/assembly/utils/componentRules'
import { portalRef } from '../../portalRefs'
import type { ComponentSchema } from '../../schemas/components'
import type { StitchLineSchema } from '../../schemas/stitching'
import { AssemblySchema, SubProjectSchema } from '../../schemas/subProject'
import { accessors } from '../../utils/accessors'
import { treeNodeIdFactory } from '../../utils/factory/treeIdFactory'
import { isDefined } from '../../utils/isDefined'
import { narrowers } from '../../utils/narrowers'
import { noop } from '../../utils/noop'
import { toaster } from '../Toaster'
import { ActionsMenuSection } from './ActionsMenuSection'
import {
  CloneMenuItem,
  DeleteBindingsMenuItem,
  DeleteMenuItem,
  EditBindingsMenuItem,
  FlipHorizontalMenuItem,
  FlipVerticalMenuItem,
} from './CommonActionsMenuItems'
import {
  AddComponentMenuItem,
  AddComponentStitchLineMenuItem,
  AddHoleMenuItem,
  ExportComponentPngMenuItem,
} from './ComponentActionsMenuItems'

type ComponentActionsProps = {
  component: ComponentSchema
  assembly: AssemblySchema
  size: IconButtonProps['size']
  onDelete?: (componentId: string) => void
}

const childTypes: ComponentSchema['type'][] = ['panel', 'guide', 'pocket-cluster', 't-pocket', 'front-pocket']

export const ComponentActionsMenu: FC<ComponentActionsProps> = ({ component, size, assembly, onDelete = noop }) => {
  const { openDialog } = useEditorDialogsContext()
  const { selection } = useDrawAreaContext()
  const { expand } = useAssemblyTree()
  const componentNodeId = treeNodeIdFactory.components.component(component)
  const { t } = useTranslation()
  const { project } = useProject()
  const { settings } = useGlobalSettings()
  const exportDrawAreaContext = useAssemblyDrawArea({ isInteractive: false })
  const { subProject: selectedSubProject } = useOptionalSubProject()
  const { cloneAssembly, deleteSubProject } = useProjectOperations()
  const { deleteModelBindingFields, addComponent, addHole, addStitchLine, deleteComponent, flip } =
    useAssemblyOperations(assembly.id)
  const { navigateToProject, navigateToSubProject } = useEditorContext()
  const nextSelectedSubProjectAfterDelete = useMemo((): SubProjectSchema | undefined => {
    // No subproject selected, we won't select any. This shouldn't happen as /projects/id autoselects a subproject if there are any.
    if (!isDefined(selectedSubProject?.id)) {
      return undefined
    }
    // We are not deleting the same subproject as the selected one, preserve the selected one.
    if (selectedSubProject.id !== assembly.id) {
      return selectedSubProject
    }
    const assemblyIndex = project.subProjects.findIndex((candidate) => candidate.id === selectedSubProject.id)
    if (project.subProjects.length === 1 && project.subProjects[0] === selectedSubProject) {
      return undefined
    }
    return assemblyIndex === 0 ? project.subProjects[1] : project.subProjects[assemblyIndex - 1]
  }, [project.subProjects, selectedSubProject, assembly.id])

  const deleteRoot = useCallback((): void => {
    if (isDefined(selectedSubProject) && selectedSubProject.id !== nextSelectedSubProjectAfterDelete?.id) {
      if (isDefined(nextSelectedSubProjectAfterDelete)) {
        navigateToSubProject(nextSelectedSubProjectAfterDelete.id)
      } else {
        navigateToProject()
      }
    }
    deleteSubProject(assembly.id)
    onDelete(component.id)
  }, [
    deleteSubProject,
    navigateToProject,
    navigateToSubProject,
    nextSelectedSubProjectAfterDelete,
    onDelete,
    component.id,
    selectedSubProject,
    assembly.id,
  ])

  const handleActionsClick = useCallback((event: MouseEvent<HTMLDivElement>): void => {
    event.stopPropagation()
  }, [])

  const handleAddChild = useCallback(
    (type: ComponentSchema['type']): void => {
      addComponent({ parentId: component.id, type, position: type === 't-pocket' ? 'start' : 'end' })
      expand(componentNodeId)
    },
    [addComponent, component.id, componentNodeId, expand],
  )

  const handleDelete = useCallback((): void => {
    switch (component.type) {
      case 'root-panel': {
        deleteRoot()
        break
      }
      default: {
        deleteComponent({ id: component.id })
        onDelete(component.id)
        break
      }
    }
  }, [onDelete, component.id, component.type, deleteComponent, deleteRoot])

  const accessor = accessors.assembly(assembly)
  const hasBindings = useMemo<boolean>(
    () => accessor.binding.byModel(component.id).length > 0,
    [accessor, component.id],
  )

  const handleDeleteBindings = useCallback((): void => {
    deleteModelBindingFields({ modelId: component.id })
  }, [deleteModelBindingFields, component.id])

  const handleEditBindings = useCallback((): void => {
    // Close the floating editor before its document mouseup listener can dismiss the dialog.
    selection.clearSelection()
    openDialog({ type: 'edit-bindings', source: component })
  }, [selection, openDialog, component])

  const handleClone = useCallback((): void => {
    switch (component.type) {
      case 'root-panel': {
        cloneAssembly(assembly)
        break
      }
      case 't-pocket':
      case 'guide':
      case 'panel':
      case 'pocket-cluster': {
        // Close the floating editor before its document mouseup listener can dismiss the dialog.
        selection.clearSelection()
        openDialog({ type: 'clone-component', component })
        break
      }
    }
  }, [selection, cloneAssembly, component, openDialog, assembly])

  const handleAddStitchLine = useCallback(
    (type: StitchLineSchema['type']): void => {
      addStitchLine({ targetType: 'component', targetId: component.id, type })
      expand(componentNodeId)
    },
    [addStitchLine, component.id, componentNodeId, expand],
  )

  const handleAddHole = useCallback((): void => {
    addHole({ targetId: component.id })
    expand(componentNodeId)
  }, [addHole, component.id, componentNodeId, expand])

  const handleExportPng = useCallback(async (): Promise<void> => {
    try {
      await exportComponentPng({
        project,
        assembly,
        componentId: component.id,
        settings,
        context: exportDrawAreaContext,
        translation: t,
      })
    } catch (error) {
      console.error('Unable to export component:', error)
      toaster.create({ type: 'error', title: t.dialogs.export.errors.exportFailed })
    }
  }, [project, assembly, component.id, settings, exportDrawAreaContext, t])

  const possibleChildTypes = childTypes.filter((type) => {
    if (narrowers.is.pocketCluster(component)) {
      return type === 't-pocket' || type === 'front-pocket'
    }
    return canAddChild(component, type, accessor)
  })
  const stitchLineTypes = getComponentStitchLineTypes(component)

  const canClone = narrowers.is.rootPanel(component) || canCloneComponent(component)
  const canDelete = narrowers.is.rootPanel(component) || canDeleteComponent(component, accessor)
  const handleFlipHorizontal = useCallback((): void => {
    flip({ model: component, axis: 'horizontal' })
  }, [component, flip])
  const handleFlipVertical = useCallback((): void => {
    flip({ model: component, axis: 'vertical' })
  }, [component, flip])
  return (
    <Box onClick={handleActionsClick}>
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
                {possibleChildTypes.map((type) => (
                  <AddComponentMenuItem
                    key={type}
                    type={type}
                    disabled={!canAddChild(component, type, accessor)}
                    onSelect={handleAddChild}
                  />
                ))}
              </ActionsMenuSection>
              <ActionsMenuSection>
                {canAddHole(component) && <AddHoleMenuItem onSelect={handleAddHole} />}
              </ActionsMenuSection>
              <ActionsMenuSection>
                {stitchLineTypes.map((type) => (
                  <AddComponentStitchLineMenuItem
                    key={type}
                    type={type}
                    disabled={!canAddStitchLine(component, accessor, type)}
                    onSelect={handleAddStitchLine}
                  />
                ))}
              </ActionsMenuSection>
              <ActionsMenuSection>
                <ExportComponentPngMenuItem
                  disabled={
                    (narrowers.is.pocketCluster(component) || narrowers.is.guide(component)) &&
                    component.children.length === 0
                  }
                  onSelect={handleExportPng}
                />
              </ActionsMenuSection>
              <ActionsMenuSection>
                {!narrowers.is.rootPanel(component) && <FlipHorizontalMenuItem onSelect={handleFlipHorizontal} />}
                {!narrowers.is.rootPanel(component) && <FlipVerticalMenuItem onSelect={handleFlipVertical} />}
              </ActionsMenuSection>
              <ActionsMenuSection>
                <EditBindingsMenuItem onSelect={handleEditBindings} />
                <DeleteBindingsMenuItem disabled={!hasBindings} onSelect={handleDeleteBindings} />
              </ActionsMenuSection>
              <ActionsMenuSection>
                <CloneMenuItem disabled={!canClone} onSelect={handleClone} />
                <DeleteMenuItem disabled={!canDelete} onSelect={handleDelete} />
              </ActionsMenuSection>
            </Menu.Content>
          </Menu.Positioner>
        </Portal>
      </Menu.Root>
    </Box>
  )
}
