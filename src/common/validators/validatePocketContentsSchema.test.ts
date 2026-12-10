import { describe, expect, it } from 'vitest'
import { defaultHasPocketItem } from '../defaultStates'
import type { HasPocketItemSchema } from '../schemas/components'
import type { BaseValidationContextSchema } from '../schemas/validation'
import { EN } from '../translations/en'
import { getEditableSchema } from '../utils/getEditableSchema'
import { validatePocketContentsSchema } from './validatePocketContentsSchema'

const context: BaseValidationContextSchema = { language: 'en-GB', t: EN.validation }
const current: HasPocketItemSchema = { ...defaultHasPocketItem, itemIds: ['first', 'second'] }
const input = getEditableSchema(current, { language: 'en-GB' })

describe('validatePocketContentsSchema', () => {
  it('preserves ordered references while committing offsets', () => {
    const result = validatePocketContentsSchema(
      { ...input, itemCrossAxisOffset: '-3', itemOpeningOffset: '7' },
      current,
      context,
    )
    expect(result.isValid).toBe(true)
    expect(result.committedValue).toEqual({
      itemIds: ['first', 'second'],
      itemCrossAxisOffset: -3,
      itemOpeningOffset: 7,
    })
  })
  it('rejects a negative opening offset without rejecting a signed cross-axis offset', () => {
    const result = validatePocketContentsSchema(
      { ...input, itemOpeningOffset: '-1', itemCrossAxisOffset: '-2' },
      current,
      context,
    )
    expect(result.isValid).toBe(false)
    expect(result.issues.itemOpeningOffset?.severity).toBe('error')
    expect(result.issues.itemCrossAxisOffset).toBeUndefined()
    expect(result.committedValue).toEqual({ itemIds: current.itemIds, itemOpeningOffset: 0, itemCrossAxisOffset: -2 })
  })
})
