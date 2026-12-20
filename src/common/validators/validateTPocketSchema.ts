import type { TPocketSchema } from '../schemas/components'
import type { EditableSchema } from '../schemas/editable'
import type { IssuesSchema } from '../schemas/issues'
import type { ComponentBasedValidationContextSchema, ValidationResultSchema } from '../schemas/validation'
import { accessors } from '../utils/accessors'
import { createInvalidValidationResult, createValidValidationResult } from './createValidationResult'
import { validateName } from './validateName'
import { validateNumber } from './validateNumber'
import { validateOptionalHexColor } from './validateOptionalHexColor'
import { validatePocketContentsSchema } from './validatePocketContentsSchema'
export const validateTPocketSchema = (
  input: EditableSchema<TPocketSchema>,
  currentValue: TPocketSchema,
  context: ComponentBasedValidationContextSchema,
): ValidationResultSchema<TPocketSchema> => {
  const nameResult = validateName(
    input.name,
    currentValue.name,
    currentValue.id,
    accessors.assembly(context.assembly).component.components(),
    context,
  )
  const colorResult = validateOptionalHexColor(input.color, currentValue.color, context)
  const tPocketTabWidthResult = validateNumber(input.tPocketTabWidth, currentValue.tPocketTabWidth, context, {
    min: 0,
    minInclusive: false,
  })
  const tPocketTaperResult = validateNumber(input.tPocketTaper, currentValue.tPocketTaper, context, {
    min: 0,
    minInclusive: false,
  })
  const pocketItemResult = validatePocketContentsSchema(input, currentValue, context)

  const issues: IssuesSchema<TPocketSchema> = {
    ...pocketItemResult.issues,
    name: nameResult.issues,
    color: colorResult.issues,
    tPocketTabWidth: tPocketTabWidthResult.issues,
    tPocketTaper: tPocketTaperResult.issues,
    openingId: undefined,
  }
  const committedValue: TPocketSchema = {
    ...currentValue,
    ...pocketItemResult.committedValue,
    name: nameResult.committedValue,
    color: colorResult.committedValue,
    tPocketTabWidth: tPocketTabWidthResult.committedValue,
    tPocketTaper: tPocketTaperResult.committedValue,
    openingId: input.openingId,
  }
  if (
    !nameResult.isValid ||
    !colorResult.isValid ||
    !tPocketTabWidthResult.isValid ||
    !tPocketTaperResult.isValid ||
    !pocketItemResult.isValid
  ) {
    return createInvalidValidationResult(issues, committedValue)
  }
  return createValidValidationResult(issues, committedValue)
}
