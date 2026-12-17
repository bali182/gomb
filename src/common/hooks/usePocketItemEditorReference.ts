import { useAtom } from 'jotai'
import { useCallback, useMemo } from 'react'
import type { PocketSchema } from '../schemas/components'
import { pocketItemReferencesAtom } from '../state/pocketItemReferencesAtom'
import { isDefined } from '../utils/isDefined'
import { useAssembly } from './useAssembly'

export type UsePocketItemEditorReferenceResult = {
  pocket: PocketSchema | undefined
  pockets: PocketSchema[]
  setPocketReference: (pocketId: string) => void
}

export const usePocketItemEditorReference = (itemId: string | undefined): UsePocketItemEditorReferenceResult => {
  const { assembly, accessor } = useAssembly()
  const [references, setReferences] = useAtom(pocketItemReferencesAtom)
  const lastUsedPocketId = isDefined(itemId) ? references[assembly.id]?.[itemId] : undefined

  const pockets = useMemo<PocketSchema[]>(() => {
    if (!isDefined(itemId)) {
      return []
    }
    return accessor.component.pockets().filter((pocket) => pocket.itemIds.includes(itemId))
  }, [accessor, itemId])

  const pocket = useMemo<PocketSchema | undefined>(
    () => pockets.find((pocket) => pocket.id === lastUsedPocketId) ?? pockets[0],
    [lastUsedPocketId, pockets],
  )

  const setPocketReference = useCallback(
    (pocketId: string): void => {
      if (!isDefined(itemId) || !pockets.some((pocket) => pocket.id === pocketId)) {
        return
      }
      setReferences((current) => ({ ...current, [assembly.id]: { ...current[assembly.id], [itemId]: pocketId } }))
    },
    [assembly.id, itemId, pockets, setReferences],
  )

  return { pocket, pockets, setPocketReference }
}
