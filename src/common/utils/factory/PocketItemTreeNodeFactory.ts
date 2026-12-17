import type { PocketItemAccessorSchema } from '../../schemas/accessors'
import type { AssemblySchema } from '../../schemas/subProject'
import type { PocketItemTreeNodeFactorySchema } from '../../schemas/treeNodeFactory'
import type { PocketItemTreeItemNodeSchema, PocketItemTreeRootNodeSchema } from '../../schemas/treeNodes'
import { accessors } from '../accessors'
import { treeNodeIdFactory } from './treeIdFactory'

export class PocketItemTreeNodeFactory implements PocketItemTreeNodeFactorySchema {
  private readonly accessor: PocketItemAccessorSchema

  constructor(assembly: AssemblySchema) {
    this.accessor = accessors.assembly(assembly).pocketItem
  }

  public root(): PocketItemTreeRootNodeSchema {
    return {
      kind: 'pocket-item-tree-root',
      id: treeNodeIdFactory.pocketItems.root(),
      children: this.accessor.pocketItems().map((item) => this.pocketItem(item.id)),
    }
  }

  public pocketItem(itemId: string): PocketItemTreeItemNodeSchema {
    return {
      kind: 'pocket-item',
      id: treeNodeIdFactory.pocketItems.pocketItem(itemId),
      item: this.accessor.byId(itemId),
    }
  }
}
