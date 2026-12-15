import { POSITION_EPSILON } from '../constants/layout'
import type { EditableSchema } from '../schemas/editable'
import type { IssuesSchema } from '../schemas/issues'
import type { PocketItemSchema } from '../schemas/pocketItem'
import type { ComponentBasedValidationContextSchema, ValidationResultSchema } from '../schemas/validation'
import { accessors } from '../utils/accessors'
import { createInvalidValidationResult, createValidValidationResult } from './createValidationResult'
import { validateName } from './validateName'
import { validateNumber } from './validateNumber'
import { validateOptionalHexColor } from './validateOptionalHexColor'

export const validatePocketItemSchema = (
  input: EditableSchema<PocketItemSchema>,
  currentValue: PocketItemSchema,
  context: ComponentBasedValidationContextSchema,
): ValidationResultSchema<PocketItemSchema> => {
  const name = validateName(
    input.name,
    currentValue.name,
    currentValue.id,
    accessors.assembly(context.assembly).pocketItem.pocketItems(),
    context,
  )
  const color = validateOptionalHexColor(input.color, currentValue.color, context)
  const width = validateNumber(input.width, currentValue.width, context, { min: POSITION_EPSILON, minInclusive: false })
  const height = validateNumber(input.height, currentValue.height, context, {
    min: POSITION_EPSILON,
    minInclusive: false,
  })
  const topLeftRadius = validateNumber(input.topLeftRadius, currentValue.topLeftRadius, context, { min: 0 })
  const topRightRadius = validateNumber(input.topRightRadius, currentValue.topRightRadius, context, { min: 0 })
  const bottomLeftRadius = validateNumber(input.bottomLeftRadius, currentValue.bottomLeftRadius, context, { min: 0 })
  const bottomRightRadius = validateNumber(input.bottomRightRadius, currentValue.bottomRightRadius, context, { min: 0 })
  const issues: IssuesSchema<PocketItemSchema> = {
    id: undefined,
    type: undefined,
    name: name.issues,
    color: color.issues,
    width: width.issues,
    height: height.issues,
    topLeftRadius: topLeftRadius.issues,
    topRightRadius: topRightRadius.issues,
    bottomLeftRadius: bottomLeftRadius.issues,
    bottomRightRadius: bottomRightRadius.issues,
  }
  const committedValue: PocketItemSchema = {
    id: currentValue.id,
    type: currentValue.type,
    name: name.committedValue,
    color: color.committedValue,
    width: width.committedValue,
    height: height.committedValue,
    topLeftRadius: topLeftRadius.committedValue,
    topRightRadius: topRightRadius.committedValue,
    bottomLeftRadius: bottomLeftRadius.committedValue,
    bottomRightRadius: bottomRightRadius.committedValue,
  }
  if (
    !name.isValid ||
    !color.isValid ||
    !width.isValid ||
    !height.isValid ||
    !topLeftRadius.isValid ||
    !topRightRadius.isValid ||
    !bottomLeftRadius.isValid ||
    !bottomRightRadius.isValid
  ) {
    return createInvalidValidationResult(issues, committedValue)
  }
  return createValidValidationResult(issues, committedValue)
}
