import type { TreeCollection } from '@chakra-ui/react'
import { useCallback, useMemo, type FC, type ReactNode, type SetStateAction } from 'react'

import { useDrawAreaContext } from '../../../contexts/DrawAreaContext'
import { useAssembly } from '../../../hooks/useAssembly'
import { usePocketItemEditorReference } from '../../../hooks/usePocketItemEditorReference'
import type { ComponentTreeNodeSchema } from '../../../schemas/treeNodes'
import { isDefined } from '../../../utils/isDefined'
import { selection as selectionIds } from '../../../utils/selection/selection'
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
  const { assembly, accessor, isComputing } = useAssembly()
  const { selected } = selection
  const selectedPocketItem =
    isDefined(selected) && selectionIds.is.pocketItem(selected)
      ? selectionIds.resolve.pocketItem(accessor, selected)
      : undefined
  const { pocket } = usePocketItemEditorReference(selectedPocketItem?.id)

  const selectedNodeIds = useMemo<string[]>(() => {
    if (isDefined(selected) && isDefined(collection.findNode(selected))) {
      return [selected]
    }
    if (isDefined(selectedPocketItem) && isDefined(pocket)) {
      return [selectionIds.create.pocketItemReference(pocket.id, selectedPocketItem.id)]
    }
    return []
  }, [selected, collection, pocket, selectedPocketItem])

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
        case 'hole':
        case 'stitch-line':
        case 'pocket-item-reference':
          return selection.select(node.id)
      }
    },
    [collection, selection],
  )

  const handleHoleDelete = useCallback(
    (holeId: string): void => {
      if (isDefined(selection.selected) && selectionIds.matches.hole(selection.selected, holeId)) {
        selection.clearSelection()
      }
    },
    [selection],
  )

  const handleStitchLineDelete = useCallback(
    (stitchLineId: string): void => {
      const stitchLine = accessor.optional.stitchLine.byId(stitchLineId)
      if (
        isDefined(stitchLine) &&
        isDefined(selection.selected) &&
        selectionIds.matches.stitchLine(selection.selected, stitchLine)
      ) {
        selection.clearSelection()
      }
    },
    [accessor, selection],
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
