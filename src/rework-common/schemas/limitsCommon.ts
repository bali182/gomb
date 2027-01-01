import type BigNumber from 'bignumber.js'
import type { SeveritySchema } from './issues'
import type { LimitReasonSchema } from './limitReasons'

/** A calculated lower or upper bound for a numeric field. */
export type NumericBoundSchema = {
  value: BigNumber
  reason: LimitReasonSchema
  severity: SeveritySchema
}

/** The optional minimum and maximum bounds for one numeric field. */
export type NumericFieldLimitsSchema = {
  min?: NumericBoundSchema
  max?: NumericBoundSchema
}

/** The side of a numeric field's limits that its current value violates. */
export type ViolatedLimitDirectionSchema = 'min' | 'max'

/** A numeric limit the current value violates. */
export type ViolatedLimitSchema = {
  direction: ViolatedLimitDirectionSchema
  bound: NumericBoundSchema
}

/**
 * Whether a value is a numeric field or contains a numeric field below nested objects.
 * Arrays are not limit containers and are not traversed.
 */
type HasNumericLimitSchema<T> = T extends readonly unknown[]
  ? false
  : T extends number
    ? true
    : T extends object
      ? true extends {
          [K in keyof T]-?: Exclude<T[K], undefined> extends number
            ? true
            : Exclude<T[K], undefined> extends readonly unknown[]
              ? false
              : Exclude<T[K], undefined> extends object
                ? HasNumericLimitSchema<Exclude<T[K], undefined>>
                : false
        }[keyof T]
        ? true
        : false
      : false

/**
 * Keys that can carry limits: direct numeric fields and objects with a numeric descendant.
 * Arrays and nonnumeric leaves are excluded so limit results do not acquire empty branches.
 */
type NumericLimitKeySchema<T> = {
  [K in keyof T]-?: Exclude<T[K], undefined> extends number
    ? K
    : Exclude<T[K], undefined> extends readonly unknown[]
      ? never
      : Exclude<T[K], undefined> extends object
        ? [true] extends [HasNumericLimitSchema<Exclude<T[K], undefined>>]
          ? K
          : never
        : never
}[keyof T]

/**
 * Converts a property value to its limit type.
 * Numbers become field limits, objects are traversed recursively, and union variants without
 * numeric fields are removed.
 */
type NumericLimitValueSchema<T, Preserved extends object> = T extends unknown
  ? T extends readonly unknown[]
    ? never
    : T extends number
      ? NumericFieldLimitsSchema
      : T extends object
        ? [true] extends [HasNumericLimitSchema<T>]
          ? NumericLimitsSchema<T, Preserved>
          : never
        : never
  : never

/**
 * Recursively builds the limit shape for a model.
 *
 * Numeric properties become optional field limits. Objects and union variants are kept only when
 * they contain a numeric field below them; arrays and other values are omitted. All limit fields
 * are optional because a numeric field may have no applicable bound.
 *
 * `Preserved` supplies the fields that are copied from `T` unchanged, typically through
 * `HasTypeSchema`. Their optionality and types are preserved, keeping discriminated unions
 * narrowable. Only the keys of `Preserved` are used, not its field types.
 */
export type NumericLimitsSchema<T, Preserved extends object = object> = T extends readonly unknown[]
  ? never
  : T extends object
    ? Pick<T, Extract<keyof T, keyof Preserved>> &
        Partial<{
          [K in NumericLimitKeySchema<T>]: NumericLimitValueSchema<Exclude<T[K], undefined>, Preserved>
        }>
    : never
