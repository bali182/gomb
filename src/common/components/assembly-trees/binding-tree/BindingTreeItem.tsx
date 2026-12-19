import { TreeView } from '@chakra-ui/react'
import { useCallback, type FC, type MouseEvent, type ReactNode } from 'react'
import { useAssemblySelectionContext } from '../../../contexts/AssemblySelectionContext'
import { usePocketItemTemplates } from '../../../contexts/PocketItemTemplatesContext'
import { useTranslation } from '../../../hooks/useTranslation'
import type { AssemblyAccessorSchema } from '../../../schemas/accessors'
import type { BindingTreeItemNodeSchema } from '../../../schemas/treeNodes'
import { TreeItemLabel, TreeItemVisual } from '../../common/tree/TreeItemVisual'
import { getAssemblyTreeNodeIcon } from '../getAssemblyTreeNodeIcon'
import { getAssemblyTreeNodeLabel } from '../getAssemblyTreeNodeLabel'
import { TreeNodeIcon } from '../TreeNodeIcon'

type BindingTreeItemProps = {
  node: BindingTreeItemNodeSchema
  accessor: AssemblyAccessorSchema
  onSelect: () => void
  renderMenu: (node: BindingTreeItemNodeSchema) => ReactNode
}
export const BindingTreeItem: FC<BindingTreeItemProps> = ({ node, accessor, onSelect, renderMenu }) => {
  const { t } = useTranslation()
  const { inferPocketItemType } = usePocketItemTemplates()
  const label = getAssemblyTreeNodeLabel(node, { t })
  const selection = useAssemblySelectionContext()
  const handlePointerEnter = useCallback((): void => selection.hover(node.id), [node.id, selection])
  const handlePointerLeave = useCallback((): void => selection.clearHover(), [selection])
  const handleClick = useCallback(
    (event: MouseEvent<HTMLDivElement>): void => {
      event.stopPropagation()
      onSelect()
    },
    [onSelect],
  )
  return (
    <TreeView.Item
      data-tree-selection-id={node.id}
      h="9"
      py="0"
      onClick={handleClick}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
    >
      <TreeItemVisual
        icon={<TreeNodeIcon icon={getAssemblyTreeNodeIcon(node, { accessor, inferPocketItemType })} />}
        isPositioned={false}
        leading={null}
        label={
          <TreeView.ItemText asChild>
            <TreeItemLabel>{label}</TreeItemLabel>
          </TreeView.ItemText>
        }
        trailing={renderMenu(node)}
      />
    </TreeView.Item>
  )
}
