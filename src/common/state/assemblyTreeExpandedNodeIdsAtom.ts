import { atom } from 'jotai'

export const assemblyTreeExpandedNodeIdsAtom = atom<Record<string, string[]>>({})
