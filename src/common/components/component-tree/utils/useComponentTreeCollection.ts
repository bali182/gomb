import { createTreeCollection, TreeCollection } from '@chakra-ui/react'
import { useMemo } from 'react'
import { AssemblySchema } from '../../../schemas/subProject'
import { ProjectTreeNode } from '../types/nodeTypes'
import { getProjectTreeNodeLabel } from './getProjectTreeNodeLabel'
import { createTreeRootNode } from './treeNodeFactories'

export type UseComponentTreeCollection = {
  showStitchLines: boolean
  showHoles: boolean
  showPocketItems: boolean
}

export const useComponentTreeCollection = (
  assembly: AssemblySchema,
  { showHoles = true, showStitchLines = true, showPocketItems = false }: Partial<UseComponentTreeCollection> = {},
) => {
  return useMemo<TreeCollection<ProjectTreeNode>>(() => {
    return createTreeCollection<ProjectTreeNode>({
      nodeToChildren: (node) => node.children,
      nodeToChildrenCount: (node) =>
        node.kind === 'stitch-line' || node.kind === 'pocket-item-reference' ? undefined : node.children.length,
      nodeToString: (node) => getProjectTreeNodeLabel(node),
      nodeToValue: (node) => node.id,
      rootNode: createTreeRootNode(assembly, showStitchLines, showHoles, showPocketItems),
    })
  }, [showHoles, showStitchLines, showPocketItems, assembly])
}
