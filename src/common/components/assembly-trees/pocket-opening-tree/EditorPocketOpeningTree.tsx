import { useCallback, useMemo, type FC, type ReactNode } from 'react'
import type { IconType } from 'react-icons'
import { PiStarDuotone } from 'react-icons/pi'
import { useDrawAreaContext } from '../../../contexts/DrawAreaContext'
import { useAssembly } from '../../../hooks/useAssembly'
import type { PocketOpeningTreeItemNodeSchema } from '../../../schemas/treeNodes'
import { isDefined } from '../../../utils/isDefined'
import { selection as selectionIds } from '../../../utils/selection/selection'
import { PocketOpeningActionsMenu } from '../../action-menus/PocketOpeningActionsMenu'
import { PocketOpeningTree } from './PocketOpeningTree'
import { usePocketOpeningTreeCollection } from './utils/usePocketOpeningTreeCollection'

export const EditorPocketOpeningTree: FC = () => {
  const { assembly, accessor, isComputing } = useAssembly()
  const { selection } = useDrawAreaContext()
  const collection = usePocketOpeningTreeCollection(assembly)
  const selectedNodeIds = useMemo<string[]>(() => {
    if (isDefined(selection.selected) && selectionIds.is.pocketOpening(selection.selected)) {
      return [selection.selected]
    }
    return []
  }, [selection.selected])

  const handleSelectionChange = useCallback(
    (nodeIds: string[]): void => {
      const nodeId = nodeIds[0]
      const node = isDefined(nodeId) ? collection.findNode(nodeId) : undefined
      if (isDefined(node) && node.kind === 'pocket-opening') {
        selection.select(node.id)
      }
    },
    [collection, selection],
  )

  const handleDelete = useCallback(
    (openingId: string): void => {
      const opening = accessor.optional.pocketOpening.byId(openingId)
      if (
        isDefined(opening) &&
        isDefined(selection.selected) &&
        selectionIds.matches.pocketOpening(selection.selected, opening)
      ) {
        selection.clearSelection()
      }
    },
    [accessor, selection],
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
