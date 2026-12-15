import { describe, expect, it } from 'vitest'
import { POSITION_EPSILON } from '../constants/layout'
import { defaultStitchingSettings } from '../defaultStates'
import { getComputedAssembly } from '../logic/getComputedAssembly'
import type { EditableSchema } from '../schemas/editable'
import type { PocketItemSchema } from '../schemas/pocketItem'
import type { ComponentBasedValidationContextSchema } from '../schemas/validation'
import { d } from '../testData'
import { EN } from '../translations/en'
import { HU } from '../translations/hu'
import { getEditableSchema } from '../utils/getEditableSchema'
import { validatePocketItemSchema } from './validatePocketItemSchema'

const current: PocketItemSchema = {
  type: 'pocket-item',
  id: 'item',
  name: 'EUR (fekvő) 1',
  width: 160,
  height: 82,
  topLeftRadius: 1,
  topRightRadius: 2,
  bottomLeftRadius: 3,
  bottomRightRadius: 4,
  color: '#123456',
}
const assembly = d.assembly({
  id: 'assembly',
  root: d.rootPanel({ id: 'root' }),
  pocketItems: [current, { ...current, id: 'other', name: 'Taken' }],
})
const context: ComponentBasedValidationContextSchema = {
  language: 'en-GB',
  t: EN.validation,
  assembly,
  project: d.project({ id: 'project', subProjects: [assembly] }),
  computedAssembly: getComputedAssembly(assembly, defaultStitchingSettings),
}
const editable = getEditableSchema(current, { language: 'en-GB' })
const dimensions: ('width' | 'height')[] = ['width', 'height']
const corners: ('topLeftRadius' | 'topRightRadius' | 'bottomLeftRadius' | 'bottomRightRadius')[] = [
  'topLeftRadius',
  'topRightRadius',
  'bottomLeftRadius',
  'bottomRightRadius',
]

describe('validatePocketItemSchema', () => {
  it('accepts the current name and preserves identity', () => {
    const result = validatePocketItemSchema({ ...editable, id: 'replacement', name: 'Renamed' }, current, context)
    expect(result.isValid).toBe(true)
    expect(result.value).toEqual({ ...current, name: 'Renamed' })
    expect(validatePocketItemSchema(editable, current, context).isValid).toBe(true)
  })

  it.each(['', 'Taken'])('rejects name %j and preserves valid field edits', (name) => {
    const result = validatePocketItemSchema({ ...editable, name, width: '170' }, current, context)
    expect(result.isValid).toBe(false)
    expect(result.issues.name?.severity).toBe('error')
    expect(result.committedValue).toEqual({ ...current, width: 170 })
  })

  it('permits a name used only in another assembly', () => {
    const other = d.assembly({
      id: 'other-assembly',
      root: d.rootPanel({ id: 'other-root' }),
      pocketItems: [{ ...current, id: 'external', name: 'External name' }],
    })
    const result = validatePocketItemSchema({ ...editable, name: 'External name' }, current, {
      ...context,
      project: d.project({ id: 'project', subProjects: [assembly, other] }),
    })
    expect(result.isValid).toBe(true)
  })

  describe.each(dimensions)('%s', (field) => {
    it.each(['-1', '0', '0.000000001', '0.00000001', '', '-', 'abc'])(
      'rejects %j and preserves the previous dimension',
      (value) => {
        const input: EditableSchema<PocketItemSchema> = { ...editable, [field]: value, name: 'Valid rename' }
        const result = validatePocketItemSchema(input, current, context)
        expect(result.isValid).toBe(false)
        expect(result.issues[field]?.severity).toBe('error')
        expect(result.committedValue[field]).toBe(current[field])
        expect(result.committedValue.name).toBe('Valid rename')
      },
    )
    it('accepts a dimension strictly above POSITION_EPSILON', () => {
      const result = validatePocketItemSchema({ ...editable, [field]: '0.00000002' }, current, context)
      expect(result.isValid).toBe(true)
      expect(result.committedValue[field]).toBeGreaterThan(POSITION_EPSILON)
    })
  })

  describe.each(corners)('%s', (field) => {
    it('rejects negative radius and preserves other valid edits', () => {
      const result = validatePocketItemSchema({ ...editable, [field]: '-1', height: '90' }, current, context)
      expect(result.isValid).toBe(false)
      expect(result.issues[field]?.severity).toBe('error')
      expect(result.committedValue[field]).toBe(current[field])
      expect(result.committedValue.height).toBe(90)
    })
    it.each(['0', '1000'])('stores radius %s independently of computed upper limits', (value) => {
      const result = validatePocketItemSchema({ ...editable, [field]: value }, current, context)
      expect(result.isValid).toBe(true)
      expect(result.committedValue[field]).toBe(Number(value))
    })
  })

  it.each(['#abcdef', '#ABCDEF80', undefined])('accepts optional color %s', (color) => {
    const result = validatePocketItemSchema({ ...editable, color }, current, context)
    expect(result.isValid).toBe(true)
    expect(result.committedValue.color).toBe(color)
  })

  it('retains the previous color when the new color is invalid', () => {
    const result = validatePocketItemSchema({ ...editable, color: 'green', width: '170' }, current, context)
    expect(result.isValid).toBe(false)
    expect(result.issues.color?.severity).toBe('error')
    expect(result.committedValue.color).toBe(current.color)
    expect(result.committedValue.width).toBe(170)
  })

  it('parses localized fractional dimensions and radii', () => {
    const result = validatePocketItemSchema(
      { ...getEditableSchema(current, { language: 'hu-HU' }), width: '85,6', height: '53,98', topLeftRadius: '3,18' },
      current,
      { ...context, language: 'hu-HU', t: HU.validation },
    )
    expect(result.isValid).toBe(true)
    expect(result.value).toMatchObject({ width: 85.6, height: 53.98, topLeftRadius: 3.18 })
  })
})
