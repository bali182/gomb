import { createTreeCollection, type TreeCollection } from '@chakra-ui/react'
import { useMemo } from 'react'
import { useTranslation } from '../../../../hooks/useTranslation'
import type { AssemblySchema } from '../../../../schemas/subProject'
import type { PocketItemTreeNodeSchema } from '../../../../schemas/treeNodes'
import { PocketItemTreeNodeFactory } from '../../../../utils/factory/PocketItemTreeNodeFactory'
import { getAssemblyTreeNodeLabel } from '../../getAssemblyTreeNodeLabel'

export const usePocketItemTreeCollection = (assembly: AssemblySchema): TreeCollection<PocketItemTreeNodeSchema> => {
  const { t } = useTranslation()
  return useMemo<TreeCollection<PocketItemTreeNodeSchema>>(
    () =>
      createTreeCollection<PocketItemTreeNodeSchema>({
        rootNode: new PocketItemTreeNodeFactory(assembly).root(),
        nodeToChildren: (node) => (node.kind === 'pocket-item-tree-root' ? node.children : []),
        nodeToString: (node) => getAssemblyTreeNodeLabel({ node, assembly, t }),
        nodeToValue: (node) => node.id,
      }),
    [assembly, t],
  )
}
