import { Box, Icon, IconButton, type SystemStyleObject } from '@chakra-ui/react'
import type { FC } from 'react'
import { PiCaretRight, PiDotsSixVertical, PiStarDuotone } from 'react-icons/pi'
import { useTranslation } from '../../hooks/useTranslation'
import type { AssemblyTreeDragDataSchema } from '../../schemas/dragData'
import type { AssemblySchema } from '../../schemas/subProject'
import { TreeItemLabel, TreeItemVisual } from '../common/tree/TreeItemVisual'
import { TreeNodeIcon } from './TreeNodeIcon'
import { getAssemblyTreeNodeIcon } from './getAssemblyTreeNodeIcon'
import { getAssemblyTreeNodeLabel } from './getAssemblyTreeNodeLabel'

type TreeDragPreviewProps = {
  dragData: AssemblyTreeDragDataSchema
  assembly: AssemblySchema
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

export const TreeDragPreview: FC<TreeDragPreviewProps> = ({ dragData, assembly }) => {
  const { node } = dragData
  const { t } = useTranslation()
  const badge =
    node.kind === 'pocket-opening' && assembly.defaultPocketOpening === node.opening.id ? PiStarDuotone : undefined
  return (
    <Box aria-hidden="true" css={previewStyles}>
      {dragData.indexPath.slice(1).map((_index: number, depth: number) => (
        <Box key={depth} flexShrink="0" width="6" />
      ))}
      <TreeItemVisual
        icon={<TreeNodeIcon icon={getAssemblyTreeNodeIcon({ node, assembly })} badge={badge} />}
        isPositioned={false}
        trigger={
          node.kind === 'component' || node.kind === 'hole' ? (
            <Icon as={PiCaretRight} size="sm" opacity={node.children.length > 0 ? undefined : 0.4} />
          ) : undefined
        }
        label={<TreeItemLabel>{getAssemblyTreeNodeLabel({ node, assembly, t })}</TreeItemLabel>}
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
