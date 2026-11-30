import { useMemo } from 'react'
import type { PocketSchema } from '../schemas/components'
import type { IssuesSchema } from '../schemas/issues'
import type { PocketOpeningSchema } from '../schemas/pocketOpening'
import { getLimitIssues } from '../utils/getLimitIssues'
import { isDefined } from '../utils/isDefined'
import { noIssues } from '../utils/issueUtils'
import { useComputedAssembly } from './useComputedAssembly'
import { useTranslation } from './useTranslation'

export const usePocketOpeningLimitIssues = (
  opening: PocketOpeningSchema,
  pocket: PocketSchema | undefined,
): IssuesSchema<PocketOpeningSchema> => {
  const { computedAccessor } = useComputedAssembly()
  const translation = useTranslation()
  const limits = isDefined(pocket) ? computedAccessor.optional.limits.component(pocket.id) : undefined

  return useMemo<IssuesSchema<PocketOpeningSchema>>(() => {
    if (
      !isDefined(limits) ||
      (limits.type !== 'front-pocket' && limits.type !== 't-pocket') ||
      limits.opening.type !== opening.type
    ) {
      return noIssues<PocketOpeningSchema>()
    }
    return getLimitIssues(opening, limits.opening, translation)
  }, [opening, limits, translation])
}
