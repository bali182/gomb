import { useCallback, useMemo, type FC, type ReactNode } from 'react'
import type { IconType } from 'react-icons'
import { PiStarDuotone } from 'react-icons/pi'
import { useDrawAreaContext } from '../../../contexts/DrawAreaContext'
import { useAssembly } from '../../../hooks/useAssembly'
import type { PocketOpeningTreeItemNodeSchema } from '../../../schemas/treeNodes'
import { treeNodeIdFactory } from '../../../utils/factory/treeIdFactory'
import { isDefined } from '../../../utils/isDefined'
import { narrowers } from '../../../utils/narrowers'
import { PocketOpeningActionsMenu } from '../../action-menus/PocketOpeningActionsMenu'
import { PocketOpeningTree } from './PocketOpeningTree'
import { usePocketOpeningTreeCollection } from './utils/usePocketOpeningTreeCollection'

export const EditorPocketOpeningTree: FC = () => {
  const { assembly, isComputing } = useAssembly()
  const { selection } = useDrawAreaContext()
  const collection = usePocketOpeningTreeCollection(assembly)
  const selectedNodeIds = useMemo<string[]>(() => {
    if (isDefined(selection.selected) && narrowers.is.pocketOpening(selection.selected)) {
      return [treeNodeIdFactory.pocketOpenings.pocketOpening(selection.selected.id)]
    }
    return []
  }, [selection.selected])

  const handleSelectionChange = useCallback(
    (nodeIds: string[]): void => {
      const nodeId = nodeIds[0]
      const node = isDefined(nodeId) ? collection.findNode(nodeId) : undefined
      if (isDefined(node) && node.kind === 'pocket-opening') {
        selection.select(node.opening)
      }
    },
    [collection, selection],
  )

  const handleDelete = useCallback(
    (openingId: string): void => {
      if (
        isDefined(selection.selected) &&
        narrowers.is.pocketOpening(selection.selected) &&
        selection.selected.id === openingId
      ) {
        selection.clearSelection()
      }
    },
    [selection],
  )
  const renderMenu = useCallback(
    (node: PocketOpeningTreeItemNodeSchema): ReactNode => (
      <PocketOpeningActionsMenu opening={node.opening} size="2xs" onDelete={handleDelete} />
    ),
    [handleDelete],
  )
  const getDefaultOpeningBadge = useCallback(
    (node: PocketOpeningTreeItemNodeSchema): IconType | undefined =>
      node.opening.id === assembly.defaultPocketOpening ? PiStarDuotone : undefined,
    [assembly.defaultPocketOpening],
  )

  return (
    <PocketOpeningTree
      collection={collection}
      assembly={assembly}
      selection={selectedNodeIds}
      onSelectionChange={handleSelectionChange}
      selectionMode="single"
      hasDragAndDrop={true}
      isComputing={isComputing}
      getIconBadge={getDefaultOpeningBadge}
      renderMenu={renderMenu}
    />
  )
}
