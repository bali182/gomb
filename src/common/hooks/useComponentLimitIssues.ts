import { useMemo } from 'react'
import type { ComponentSchema } from '../schemas/components'
import type { IssuesSchema } from '../schemas/issues'
import { getLimitIssues } from '../utils/getLimitIssues'
import { isDefined } from '../utils/isDefined'
import { noIssues } from '../utils/issueUtils'
import { useComputedAssembly } from './useComputedAssembly'
import { useTranslation } from './useTranslation'

export const useComponentLimitIssues = (component: ComponentSchema): IssuesSchema<ComponentSchema> => {
  const { computedAccessor } = useComputedAssembly()
  const translation = useTranslation()
  const limits = computedAccessor.optional.limits.component(component.id)
  return useMemo<IssuesSchema<ComponentSchema>>(() => {
    if (!isDefined(limits) || limits.type !== component.type) {
      return noIssues<ComponentSchema>()
    }
    return getLimitIssues(component, limits, translation)
  }, [component, limits, translation])
}
