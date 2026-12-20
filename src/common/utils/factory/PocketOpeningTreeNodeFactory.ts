import type { PocketOpeningAccessorSchema } from '../../schemas/accessors'
import type { AssemblySchema } from '../../schemas/subProject'
import type { PocketOpeningTreeNodeFactorySchema } from '../../schemas/treeNodeFactory'
import type { PocketOpeningTreeItemNodeSchema, PocketOpeningTreeRootNodeSchema } from '../../schemas/treeNodes'
import { accessors } from '../accessors'
import { treeNodeIdFactory } from './treeIdFactory'

export class PocketOpeningTreeNodeFactory implements PocketOpeningTreeNodeFactorySchema {
  private readonly accessor: PocketOpeningAccessorSchema

  constructor(assembly: AssemblySchema) {
    this.accessor = accessors.assembly(assembly).pocketOpening
  }

  public root(): PocketOpeningTreeRootNodeSchema {
    return {
      kind: 'pocket-opening-tree-root',
      id: treeNodeIdFactory.pocketOpenings.root(),
      children: this.accessor.pocketOpenings().map((opening) => this.pocketOpening(opening.id)),
    }
  }

  public pocketOpening(openingId: string): PocketOpeningTreeItemNodeSchema {
    const opening = this.accessor.byId(openingId)
    return {
      kind: 'pocket-opening',
      id: treeNodeIdFactory.pocketOpenings.pocketOpening(opening),
      opening,
    }
  }
}
