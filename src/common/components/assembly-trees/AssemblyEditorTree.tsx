import { Badge, HStack } from '@chakra-ui/react'
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type FC } from 'react'
import { useAssemblyTree } from '../../contexts/AssemblyTreeContext'
import { useDrawAreaContext } from '../../contexts/DrawAreaContext'
import { useAssembly } from '../../hooks/useAssembly'
import { useAssemblyOperations } from '../../hooks/useAssemblyOperations'
import { useGlobalSettings } from '../../hooks/useGlobalSettings'
import { useTranslation } from '../../hooks/useTranslation'
import type { BindingFieldInputSchema } from '../../schemas/factory'
import type { AddPocketItemParamsSchema } from '../../schemas/operations'
import type { PocketOpeningSchema } from '../../schemas/pocketOpening'
import type { TreeSectionsSettingsSchema } from '../../schemas/settings'
import { isDefined } from '../../utils/isDefined'
import { selection as selectionIds } from '../../utils/selection/selection'
import { AddBindingPopover } from '../action-menus/AddBindingPopover'
import { AddPocketItemPopover } from '../action-menus/AddPocketItemPopover'
import { AddPocketOpeningMenu } from '../action-menus/AddPocketOpeningMenu'
import {
  ResizableAccordion,
  type ResizableAccordionChangeEvent,
  type ResizableAccordionHandle,
} from '../common/resizable-accordion/ResizableAccordion'
import {
  ResizableAccordionHeaderButton,
  ResizableAccordionHeaderIconButton,
} from '../common/resizable-accordion/ResizableAccordionHeaderButtons'
import { ResizableAccordionItem } from '../common/resizable-accordion/ResizableAccordionItem'
import { CollapseAllIcon } from '../icons/CollapseAllIcon'
import { ExpandAllIcon } from '../icons/ExpandAllIcon'
import { RootPanelTurnIcon } from '../icons/RootPanelTurnIcon'
import { EditorTreeDragAndDrop } from './EditorTreeDragAndDrop'
import { EditorBindingTree } from './binding-tree/EditorBindingTree'
import { EditorComponentTree } from './component-tree/EditorComponentTree'
import { getNextExpandedNodeIds } from './component-tree/utils/getNextExpandedNodeIds'
import { EditorPocketItemTree } from './pocket-item-tree/EditorPocketItemTree'
import { EditorPocketOpeningTree } from './pocket-opening-tree/EditorPocketOpeningTree'

type ItemCounts = {
  components: number
  pocketItems: number
  pocketOpenings: number
  bindings: number
}

export const AssemblyEditorTree: FC = () => {
  const { t } = useTranslation()
  const { assembly, accessor, isComputing, setEditingInputId } = useAssembly()
  const { addBinding, addPocketItem, addPocketOpening } = useAssemblyOperations(assembly.id)
  const { setUISettings, settings } = useGlobalSettings()
  const [treeSections, setTreeSections] = useState<TreeSectionsSettingsSchema>(() => settings.ui.treeSections)
  const accordionRef = useRef<ResizableAccordionHandle>(null)
  const { selection, flipRootPanelFace } = useDrawAreaContext()
  const { selected, clearSelection, select } = selection
  const { collection, expandedNodeIds, setExpandedNodeIds } = useAssemblyTree()

  useEffect(() => {
    if (isDefined(selected)) {
      setExpandedNodeIds((current: string[]): string[] => getNextExpandedNodeIds(selected, accessor, current))
    }
  }, [selected, accessor, setExpandedNodeIds])

  const handleTreeSectionsChange = useCallback(
    (event: ResizableAccordionChangeEvent): void => {
      const next: TreeSectionsSettingsSchema = {
        components: event.value.components,
        pocketItems: event.value.pocketItems,
        openings: event.value.openings,
        bindings: event.value.bindings,
      }
      setTreeSections(next)
      switch (event.type) {
        case 'resize-start':
        case 'resize':
          return
        case 'resize-end':
        case 'resize-cancel':
        case 'toggle':
        case 'programmatic':
          setUISettings({ treeSections: next })
      }
    },
    [setUISettings],
  )

  useLayoutEffect(() => {
    if (!isDefined(selected)) {
      return
    }
    if (selectionIds.is.pocketOpening(selected)) {
      accordionRef.current?.setItemState('openings', { open: true })
    } else if (selectionIds.is.pocketItem(selected)) {
      accordionRef.current?.setItemState('pocketItems', { open: true })
    } else if (selectionIds.is.binding(selected)) {
      accordionRef.current?.setItemState('bindings', { open: true })
    }
  }, [selected])

  const handleCollapseAll = useCallback((): void => {
    setExpandedNodeIds([])
  }, [setExpandedNodeIds])

  const handleExpandAll = useCallback((): void => {
    setExpandedNodeIds(collection.getBranchValues())
  }, [collection, setExpandedNodeIds])

  const handleAddBinding = useCallback(
    (field: BindingFieldInputSchema): boolean => {
      const { bindingId } = addBinding({ type: 'equal-binding', field })
      if (!isDefined(bindingId)) {
        return false
      }

      select(selectionIds.create.equalBinding(bindingId))
      return true
    },
    [addBinding, select],
  )

  const handleAddPocketOpening = useCallback(
    (type: PocketOpeningSchema['type']): void => {
      setEditingInputId(undefined)
      addPocketOpening({ type })
      accordionRef.current?.setItemState('openings', { open: true })
    },
    [addPocketOpening, setEditingInputId],
  )

  const handleAddPocketItem = useCallback(
    (params: AddPocketItemParamsSchema): void => {
      setEditingInputId(undefined)
      addPocketItem(params)
      accordionRef.current?.setItemState('pocketItems', { open: true })
    },
    [addPocketItem, setEditingInputId],
  )

  const itemCounts = useMemo<ItemCounts>(() => {
    return {
      components: accessor.component.components().length,
      pocketItems: accessor.pocketItem.pocketItems().length,
      bindings: accessor.binding.bindings().length,
      pocketOpenings: accessor.pocketOpening.pocketOpenings().length,
    }
  }, [accessor])

  return (
    <div style={{ height: '100%' }} onClickCapture={clearSelection}>
      <EditorTreeDragAndDrop>
        <ResizableAccordion ref={accordionRef} value={treeSections} onValueChange={handleTreeSectionsChange}>
          <ResizableAccordionItem
            id="components"
            title={
              <HStack gap="2">
                {t.project.tree.sections.components}
                <Badge bg="bg" variant="surface">
                  {itemCounts.components}
                </Badge>
              </HStack>
            }
            actions={
              <HStack gap="1">
                <ResizableAccordionHeaderButton disabled={isComputing} onClick={flipRootPanelFace}>
                  <RootPanelTurnIcon />
                  {t.project.rootPanelFaces.flip}
                </ResizableAccordionHeaderButton>
                <ResizableAccordionHeaderIconButton onClick={handleExpandAll}>
                  <ExpandAllIcon />
                </ResizableAccordionHeaderIconButton>
                <ResizableAccordionHeaderIconButton onClick={handleCollapseAll}>
                  <CollapseAllIcon />
                </ResizableAccordionHeaderIconButton>
              </HStack>
            }
          >
            <EditorComponentTree
              collection={collection}
              expandedNodeIds={expandedNodeIds}
              onExpandedChange={setExpandedNodeIds}
            />
          </ResizableAccordionItem>
          <ResizableAccordionItem
            id="pocketItems"
            title={
              <HStack gap="2">
                {t.project.tree.sections.pocketItems}
                <Badge bg="bg" variant="surface">
                  {itemCounts.pocketItems}
                </Badge>
              </HStack>
            }
            actions={<AddPocketItemPopover onAdd={handleAddPocketItem} />}
          >
            <EditorPocketItemTree />
          </ResizableAccordionItem>
          <ResizableAccordionItem
            id="openings"
            title={
              <HStack gap="2">
                {t.project.tree.sections.pocketOpenings}
                <Badge bg="bg" variant="surface">
                  {itemCounts.pocketOpenings}
                </Badge>
              </HStack>
            }
            actions={<AddPocketOpeningMenu onAdd={handleAddPocketOpening} />}
          >
            <EditorPocketOpeningTree />
          </ResizableAccordionItem>
          <ResizableAccordionItem
            id="bindings"
            title={
              <HStack gap="2">
                {t.project.tree.sections.bindings}
                <Badge bg="bg" variant="surface">
                  {itemCounts.bindings}
                </Badge>
              </HStack>
            }
            actions={<AddBindingPopover onAdd={handleAddBinding} />}
          >
            <EditorBindingTree />
          </ResizableAccordionItem>
        </ResizableAccordion>
      </EditorTreeDragAndDrop>
    </div>
  )
}
