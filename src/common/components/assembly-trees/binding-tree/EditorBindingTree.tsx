import { useCallback, type FC, type ReactNode } from 'react'
import { useDrawAreaContext } from '../../../contexts/DrawAreaContext'
import { useAssembly } from '../../../hooks/useAssembly'
import type { BindingTreeItemNodeSchema } from '../../../schemas/treeNodes'
import { isDefined } from '../../../utils/isDefined'
import { selection as selectionIds } from '../../../utils/selection/selection'
import { BindingActionsMenu } from '../../action-menus/BindingActionsMenu'
import { BindingTree } from './BindingTree'
import { useBindingTreeCollection } from './utils/useBindingTreeCollection'

export const EditorBindingTree: FC = () => {
  const { assembly, accessor } = useAssembly()
  const { selection } = useDrawAreaContext()
  const collection = useBindingTreeCollection(assembly)

  const handleDelete = useCallback(
    (bindingId: string): void => {
      if (isDefined(selection.selected) && selectionIds.matches.equalBinding(selection.selected, bindingId)) {
        selection.clearSelection()
      }
    },
    [selection],
  )

  const renderMenu = useCallback(
    (node: BindingTreeItemNodeSchema): ReactNode => (
      <BindingActionsMenu binding={node.binding} size="2xs" onDelete={handleDelete} />
    ),
    [handleDelete],
  )
  return <BindingTree collection={collection} accessor={accessor} selection={selection} renderMenu={renderMenu} />
}
