import { IconType } from 'react-icons'
import type { AssemblySchema } from '../../../schemas/subProject'
import { getModelIcon, getModelIconByType } from '../../../utils/getModelIcon'
import { ProjectTreeNode } from '../types/nodeTypes'

export const getProjectTreeNodeIcon = (node: ProjectTreeNode, assembly: AssemblySchema): IconType => {
  switch (node.kind) {
    case 'component':
      return getModelIcon(node.component, assembly)
    case 'hole':
      return getModelIconByType(node.hole.type)
    case 'stitch-line':
      return getModelIconByType(node.stitchLine.type)
    case 'pocket-item-reference':
      return getModelIconByType(node.item.type)
  }
}
