import type { CloneActionSchema, CloneSectionKey } from '../../../schemas/operations'

export const cloneActionOrder: readonly CloneActionSchema[] = ['original', 'clone', 'skip']

export const cloneActionsBySection: Record<CloneSectionKey, readonly CloneActionSchema[]> = {
  children: ['clone', 'skip'],
  holes: ['clone', 'skip'],
  stitchLines: ['clone', 'skip'],
  pocketItems: ['original', 'skip'],
  pocketOpenings: ['original', 'clone', 'skip'],
  bindings: ['original', 'clone', 'skip'],
}
