import { atom } from 'jotai'

type PocketItemReferences = Partial<Record<string, Partial<Record<string, string>>>>

// Remembers the last reference pocket for each item in an assembly during the session.
export const pocketItemReferencesAtom = atom<PocketItemReferences>({})
