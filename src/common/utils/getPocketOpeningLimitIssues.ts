import type { IssueSchema } from '../schemas/issues'
import type { NumericLimitsSchema, PocketOpeningLimitsSchema, ViolatedLimitSchema } from '../schemas/limits'
import type { PocketOpeningSchema } from '../schemas/pocketOpening'
import type { NumericFieldNameSchema } from '../schemas/utils'
import type { TranslationResult } from '../translations/getTranslation'
import { getViolatedLimit } from './getViolatedLimit'
import { isDefined } from './isDefined'
import { issueComparator } from './issueUtils'

export type PocketOpeningLimitIssues = Partial<
  Record<NumericFieldNameSchema<PocketOpeningSchema>, readonly IssueSchema[]>
>

type PocketOpeningLimitSource = {
  pocketName: string
  limits: PocketOpeningLimitsSchema
}

type GetPocketOpeningLimitIssuesParams = {
  opening: PocketOpeningSchema
  pocketLimits: readonly PocketOpeningLimitSource[]
  translation: TranslationResult
}

export const getPocketOpeningLimitIssues = ({
  opening,
  pocketLimits,
  translation,
}: GetPocketOpeningLimitIssuesParams): PocketOpeningLimitIssues => {
  const matchingLimits = pocketLimits.filter(({ limits }) => limits.type === opening.type)
  const issues: PocketOpeningLimitIssues = {}
  for (const [field, value] of Object.entries(opening)) {
    if (typeof value !== 'number') {
      continue
    }
    const fieldName = field as NumericFieldNameSchema<PocketOpeningSchema>
    const fieldIssues = getFieldIssues({ fieldName, value, pocketLimits: matchingLimits, translation })
    if (fieldIssues.length > 0) {
      issues[fieldName] = fieldIssues
    }
  }
  return issues
}

type PocketOpeningLimitGroup = {
  violation: ViolatedLimitSchema
  pocketNames: string[]
}

type GetFieldIssuesParams = {
  fieldName: NumericFieldNameSchema<PocketOpeningSchema>
  value: number
  pocketLimits: readonly PocketOpeningLimitSource[]
  translation: TranslationResult
}

const getFieldIssues = ({ fieldName, value, pocketLimits, translation }: GetFieldIssuesParams): IssueSchema[] => {
  const groups = new Map<string, PocketOpeningLimitGroup>()
  for (const { limits, pocketName } of pocketLimits) {
    const openingLimits: NumericLimitsSchema<PocketOpeningSchema> = limits
    const violation = getViolatedLimit(value, openingLimits[fieldName])
    if (!isDefined(violation)) {
      continue
    }
    const { direction, bound } = violation
    const key = JSON.stringify([direction, bound.reason, bound.severity, bound.value.toString()])
    const group = groups.get(key)
    if (isDefined(group)) {
      group.pocketNames.push(pocketName)
    } else {
      groups.set(key, { violation, pocketNames: [pocketName] })
    }
  }

  const { t } = translation
  return [...groups.values()]
    .map(({ violation: { bound }, pocketNames }): IssueSchema => {
      const message = t.limits.reasons[bound.reason](t.formatters.number.max2(bound.value.toNumber()))
      return {
        severity: bound.severity,
        message: `${message} ${t.limits.pocketOpeningAffectedPockets(pocketNames)}`,
      }
    })
    .sort(issueComparator)
}
