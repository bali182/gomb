import type { HasPocketItemSchema } from '../schemas/components'
import type { EditableSchema } from '../schemas/editable'
import type { IssuesSchema } from '../schemas/issues'
import type { BaseValidationContextSchema, ValidationResultSchema } from '../schemas/validation'
import { createInvalidValidationResult, createValidValidationResult } from './createValidationResult'
import { validateNumber } from './validateNumber'

export const validatePocketContentsSchema = (
  input: EditableSchema<HasPocketItemSchema>,
  currentValue: HasPocketItemSchema,
  context: BaseValidationContextSchema,
): ValidationResultSchema<HasPocketItemSchema> => {
  const crossAxisOffset = validateNumber(input.itemCrossAxisOffset, currentValue.itemCrossAxisOffset, context)
  const openingOffset = validateNumber(input.itemOpeningOffset, currentValue.itemOpeningOffset, context, {
    min: 0,
  })
  const issues: IssuesSchema<HasPocketItemSchema> = {
    itemCrossAxisOffset: crossAxisOffset.issues,
    itemOpeningOffset: openingOffset.issues,
  }
  const committedValue: HasPocketItemSchema = {
    itemIds: input.itemIds,
    itemCrossAxisOffset: crossAxisOffset.committedValue,
    itemOpeningOffset: openingOffset.committedValue,
  }
  if (!crossAxisOffset.isValid || !openingOffset.isValid) {
    return createInvalidValidationResult(issues, committedValue)
  }
  return createValidValidationResult(issues, committedValue)
}
