import { useMemo } from 'react'
import type { PocketOpeningSchema } from '../schemas/pocketOpening'
import { getPocketOpeningLimitIssues, type PocketOpeningLimitIssues } from '../utils/getPocketOpeningLimitIssues'
import { isDefined } from '../utils/isDefined'
import { useAssembly } from './useAssembly'
import { useComputedAssembly } from './useComputedAssembly'
import { useTranslation } from './useTranslation'

export const usePocketOpeningLimitIssues = (opening: PocketOpeningSchema): PocketOpeningLimitIssues => {
  const { accessor } = useAssembly()
  const { computedAccessor } = useComputedAssembly()
  const translation = useTranslation()

  return useMemo<PocketOpeningLimitIssues>(() => {
    const pocketLimits = accessor.component.pockets().flatMap((pocket) => {
      if (pocket.openingId !== opening.id) {
        return []
      }
      const limits = computedAccessor.optional.limits.component(pocket.id)
      if (!isDefined(limits) || (limits.type !== 'front-pocket' && limits.type !== 't-pocket')) {
        return []
      }
      return [{ pocketName: pocket.name, limits: limits.opening }]
    })

    return getPocketOpeningLimitIssues({ opening, pocketLimits, translation })
  }, [accessor, computedAccessor, opening, translation])
}
