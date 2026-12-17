import { useCallback, type FC, type ReactNode } from 'react'
import { useDrawAreaContext } from '../../../contexts/DrawAreaContext'
import { useAssembly } from '../../../hooks/useAssembly'
import type { BindingTreeItemNodeSchema } from '../../../schemas/treeNodes'
import { isDefined } from '../../../utils/isDefined'
import { narrowers } from '../../../utils/narrowers'
import { BindingActionsMenu } from '../../action-menus/BindingActionsMenu'
import { BindingTree } from './BindingTree'
import { useBindingTreeCollection } from './utils/useBindingTreeCollection'

export const EditorBindingTree: FC = () => {
  const { assembly } = useAssembly()
  const { selection } = useDrawAreaContext()
  const collection = useBindingTreeCollection(assembly)

  const handleDelete = useCallback(
    (bindingId: string): void => {
      if (
        isDefined(selection.selected) &&
        narrowers.is.binding(selection.selected) &&
        selection.selected.id === bindingId
      ) {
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
  return <BindingTree collection={collection} assembly={assembly} selection={selection} renderMenu={renderMenu} />
}
