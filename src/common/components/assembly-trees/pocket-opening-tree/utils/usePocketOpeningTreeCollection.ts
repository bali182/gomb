import { createTreeCollection, type TreeCollection } from '@chakra-ui/react'
import { useMemo } from 'react'
import { useTranslation } from '../../../../hooks/useTranslation'
import type { AssemblySchema } from '../../../../schemas/subProject'
import type { PocketOpeningTreeNodeSchema } from '../../../../schemas/treeNodes'
import { PocketOpeningTreeNodeFactory } from '../../../../utils/factory/PocketOpeningTreeNodeFactory'
import { getAssemblyTreeNodeLabel } from '../../getAssemblyTreeNodeLabel'

export const usePocketOpeningTreeCollection = (
  assembly: AssemblySchema,
): TreeCollection<PocketOpeningTreeNodeSchema> => {
  const { t } = useTranslation()
  return useMemo<TreeCollection<PocketOpeningTreeNodeSchema>>(
    () =>
      createTreeCollection<PocketOpeningTreeNodeSchema>({
        rootNode: new PocketOpeningTreeNodeFactory(assembly).root(),
        nodeToChildren: (node) => (node.kind === 'pocket-opening-tree-root' ? node.children : []),
        nodeToChildrenCount: (node) => (node.kind === 'pocket-opening-tree-root' ? node.children.length : undefined),
        nodeToString: (node) => getAssemblyTreeNodeLabel({ node, assembly, t }),
        nodeToValue: (node) => node.id,
      }),
    [assembly, t],
  )
}
