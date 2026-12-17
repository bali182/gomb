import type { TreeCollection } from '@chakra-ui/react'
import { useCallback, useMemo, type FC, type ReactNode, type SetStateAction } from 'react'

import { useDrawAreaContext } from '../../../contexts/DrawAreaContext'
import { useAssembly } from '../../../hooks/useAssembly'
import { usePocketItemEditorReference } from '../../../hooks/usePocketItemEditorReference'
import type { ComponentTreeNodeSchema } from '../../../schemas/treeNodes'
import { treeNodeIdFactory } from '../../../utils/factory/treeIdFactory'
import { isDefined } from '../../../utils/isDefined'
import { narrowers } from '../../../utils/narrowers'
import { ComponentActionsMenu } from '../../action-menus/ComponentActionsMenu'
import { HoleActionsMenu } from '../../action-menus/HoleActionsMenu'
import { PocketItemReferenceActionsMenu } from '../../action-menus/PocketItemReferenceActionsMenu'
import { StitchLineActionsMenu } from '../../action-menus/StitchLineActionsMenu'
import { ComponentTree } from './ComponentTree'

type EditorComponentTreeProps = {
  collection: TreeCollection<ComponentTreeNodeSchema>
  expandedNodeIds: string[]
  onExpandedChange: (update: SetStateAction<string[]>) => void
}

export const EditorComponentTree: FC<EditorComponentTreeProps> = ({
  collection,
  expandedNodeIds,
  onExpandedChange,
}) => {
  const { selection } = useDrawAreaContext()
  const { assembly, isComputing } = useAssembly()
  const { selected } = selection
  const selectedPocketItemId = isDefined(selected) && narrowers.is.pocketItem(selected) ? selected.id : undefined
  const { pocket } = usePocketItemEditorReference(selectedPocketItemId)

  const selectedNodeIds = useMemo<string[]>(() => {
    if (!isDefined(selected)) {
      return []
    }
    if (narrowers.is.component(selected)) {
      return [treeNodeIdFactory.components.component(selected.id)]
    }
    if (narrowers.is.hole(selected)) {
      return [treeNodeIdFactory.components.hole(selected.id)]
    }
    if (narrowers.is.stitchLine(selected)) {
      return [treeNodeIdFactory.components.stitchLine(selected.id)]
    }
    if (isDefined(selectedPocketItemId) && isDefined(pocket)) {
      return [treeNodeIdFactory.components.pocketItemReference(pocket.id, selectedPocketItemId)]
    }
    return []
  }, [selected, pocket, selectedPocketItemId])

  const handleSelectionChange = useCallback(
    (nodeIds: string[]): void => {
      const nodeId = nodeIds[0]
      const node = isDefined(nodeId) ? collection.findNode(nodeId) : undefined
      if (!isDefined(node)) {
        return
      }
      switch (node.kind) {
        case 'component-tree-root':
          return
        case 'component':
          return selection.select(node.component)
        case 'hole':
          return selection.select(node.hole)
        case 'stitch-line':
          return selection.select(node.stitchLine)
        case 'pocket-item-reference':
          return selection.select(node.item)
      }
    },
    [collection, selection],
  )

  const handleHoleDelete = useCallback(
    (holeId: string): void => {
      if (selection.selected?.id === holeId) {
        selection.clearSelection()
      }
    },
    [selection],
  )

  const handleStitchLineDelete = useCallback(
    (stitchLineId: string): void => {
      if (selection.selected?.id === stitchLineId) {
        selection.clearSelection()
      }
    },
    [selection],
  )

  const renderMenu = useCallback(
    (node: ComponentTreeNodeSchema): ReactNode => {
      switch (node.kind) {
        case 'component-tree-root':
          return null
        case 'component':
          return <ComponentActionsMenu component={node.component} size="2xs" assembly={assembly} />
        case 'hole':
          return <HoleActionsMenu hole={node.hole} onDelete={handleHoleDelete} size="2xs" />
        case 'stitch-line':
          return <StitchLineActionsMenu onDelete={handleStitchLineDelete} size="2xs" stitchLine={node.stitchLine} />
        case 'pocket-item-reference':
          return <PocketItemReferenceActionsMenu itemId={node.item.id} pocketId={node.pocketId} />
      }
    },
    [handleHoleDelete, handleStitchLineDelete, assembly],
  )

  return (
    <ComponentTree
      collection={collection}
      expandedNodeIds={expandedNodeIds}
      hasDragAndDrop={true}
      isComputing={isComputing}
      renderMenu={renderMenu}
      selection={selectedNodeIds}
      onSelectionChange={handleSelectionChange}
      selectionMode="single"
      assembly={assembly}
      onExpandedChange={onExpandedChange}
    />
  )
}
