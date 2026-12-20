import { Box, Icon, IconButton, type SystemStyleObject } from '@chakra-ui/react'
import type { FC } from 'react'
import { PiCaretRight, PiDotsSixVertical, PiStarDuotone } from 'react-icons/pi'
import { usePocketItemTemplates } from '../../contexts/PocketItemTemplatesContext'
import { useTranslation } from '../../hooks/useTranslation'
import type { AssemblyAccessorSchema } from '../../schemas/accessors'
import type { AssemblyTreeDragDataSchema } from '../../schemas/dragData'
import { TreeItemLabel, TreeItemVisual } from '../common/tree/TreeItemVisual'
import { TreeNodeIcon } from './TreeNodeIcon'
import { getAssemblyTreeNodeIcon } from './getAssemblyTreeNodeIcon'
import { getAssemblyTreeNodeLabel } from './getAssemblyTreeNodeLabel'

type TreeDragPreviewProps = {
  dragData: AssemblyTreeDragDataSchema
  accessor: AssemblyAccessorSchema
}

const previewStyles: SystemStyleObject = {
  alignItems: 'center',
  bg: 'bg.info/90',
  display: 'flex',
  height: '9',
  minWidth: '0',
  pointerEvents: 'none',
  px: '3',
  rounded: 'l2',
  textStyle: 'sm',
  userSelect: 'none',
}

export const TreeDragPreview: FC<TreeDragPreviewProps> = ({ dragData, accessor }) => {
  const { node } = dragData
  const { t } = useTranslation()
  const { inferPocketItemType } = usePocketItemTemplates()
  const badge =
    node.kind === 'pocket-opening' && accessor.optional.pocketOpening.defaultOpening()?.id === node.opening.id
      ? PiStarDuotone
      : undefined
  return (
    <Box aria-hidden="true" css={previewStyles}>
      {dragData.indexPath.slice(1).map((_index: number, depth: number) => (
        <Box key={depth} flexShrink="0" width="6" />
      ))}
      <TreeItemVisual
        icon={<TreeNodeIcon icon={getAssemblyTreeNodeIcon(node, { accessor, inferPocketItemType })} badge={badge} />}
        isPositioned={false}
        trigger={
          node.kind === 'component' || node.kind === 'hole' ? (
            <Icon as={PiCaretRight} size="sm" opacity={node.children.length > 0 ? undefined : 0.4} />
          ) : undefined
        }
        label={<TreeItemLabel>{getAssemblyTreeNodeLabel(node, { t })}</TreeItemLabel>}
        leading={
          <IconButton pointerEvents="none" size="2xs" variant="ghost" _hover={{ bg: 'transparent' }}>
            <Icon as={PiDotsSixVertical} size="sm" />
          </IconButton>
        }
        trailing={null}
      />
    </Box>
  )
}
