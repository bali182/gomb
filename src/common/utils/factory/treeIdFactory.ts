import type { TreeIdFactorySchema } from '../../schemas/treeIdFactory'

export const treeNodeIdFactory: TreeIdFactorySchema = {
  components: {
    root: (): string => 'component-tree-root',
    component: (componentId: string): string => `component:${componentId}`,
    hole: (holeId: string): string => `hole:${holeId}`,
    stitchLine: (stitchLineId: string): string => `stitch-line:${stitchLineId}`,
    pocketItemReference: (pocketId: string, itemId: string): string => `pocket-item-reference:${pocketId}:${itemId}`,
  },
  pocketItems: {
    root: (): string => 'pocket-item-tree-root',
    pocketItem: (itemId: string): string => `pocket-item:${itemId}`,
  },
  pocketOpenings: {
    root: (): string => 'pocket-opening-tree-root',
    pocketOpening: (openingId: string): string => `pocket-opening:${openingId}`,
  },
  bindings: {
    root: (): string => 'binding-tree-root',
    binding: (bindingId: string): string => `binding:${bindingId}`,
  },
}
