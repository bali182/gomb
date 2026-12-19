import type { NumericFieldLimitsSchema, ViolatedLimitSchema } from '../schemas/limits'
import { isDefined } from './isDefined'

export const getViolatedLimit = (
  value: number,
  limits: NumericFieldLimitsSchema | undefined,
): ViolatedLimitSchema | undefined => {
  if (isDefined(limits?.min) && limits.min.value.gt(value)) {
    return { direction: 'min', bound: limits.min }
  }
  if (isDefined(limits?.max) && limits.max.value.lt(value)) {
    return { direction: 'max', bound: limits.max }
  }
  return undefined
}
