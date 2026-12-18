import type { TreeIdFactorySchema } from '../../schemas/treeIdFactory'
import { selection } from '../selection/selection'

export const treeNodeIdFactory: TreeIdFactorySchema = {
  components: {
    root: (): string => 'component-tree-root',
    component: (component) => selection.create.component(component),
    hole: (holeId) => selection.create.hole(holeId),
    stitchLine: (stitchLine) => selection.create.stitchLine(stitchLine),
    pocketItemReference: (pocketId, itemId) => selection.create.pocketItemReference(pocketId, itemId),
  },
  pocketItems: {
    root: (): string => 'pocket-item-tree-root',
    pocketItem: (itemId) => selection.create.pocketItem(itemId),
  },
  pocketOpenings: {
    root: (): string => 'pocket-opening-tree-root',
    pocketOpening: (opening) => selection.create.pocketOpening(opening),
  },
  bindings: {
    root: (): string => 'binding-tree-root',
    binding: (binding) => selection.create.binding(binding),
  },
}
