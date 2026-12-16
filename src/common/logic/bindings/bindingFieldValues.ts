import { bindingFieldCompatibility } from '../../data/bindingFieldCompatibility'
import type {
  BindingCompatibilityGroupSchema,
  BindingFieldNameSchema,
  BindingFieldSchema,
  BindingValueSchema,
} from '../../schemas/bindings'
import type { ModelObjectSchema } from '../../schemas/modelObject'
import type { AssemblySchema } from '../../schemas/subProject'
import { accessors } from '../../utils/accessors'
import { isDefined } from '../../utils/isDefined'
import { narrowers } from '../../utils/narrowers'

export const areBindingValuesEqual = (first: BindingValueSchema, second: BindingValueSchema): boolean => {
  if (Array.isArray(first) && Array.isArray(second)) {
    return first.length === second.length && first.every((value, index) => value === second[index])
  }
  return Object.is(first, second)
}

const getField = <Model extends ModelObjectSchema, Field extends keyof Model & BindingFieldNameSchema>(
  model: Model,
  field: Field,
): BindingValueSchema => {
  return narrowers.assert.bindingValue(model[field])
}

export const getBindingFieldValue = (
  model: ModelObjectSchema,
  bindingField: BindingFieldSchema,
): BindingValueSchema => {
  switch (bindingField.type) {
    case 'pocket-item-binding-field':
      return getField(narrowers.assert.pocketItem(model), bindingField.field)
    case 'root-panel-face-binding-field':
      return getField(narrowers.assert.rootPanelFace(model), bindingField.field)
    case 'root-panel-binding-field':
      return getField(narrowers.assert.rootPanel(model), bindingField.field)
    case 'guide-binding-field':
      return getField(narrowers.assert.guide(model), bindingField.field)
    case 'panel-binding-field':
      return getField(narrowers.assert.panel(model), bindingField.field)
    case 'pocket-cluster-binding-field':
      return getField(narrowers.assert.pocketCluster(model), bindingField.field)
    case 'front-pocket-binding-field':
      return getField(narrowers.assert.frontPocket(model), bindingField.field)
    case 't-pocket-binding-field':
      return getField(narrowers.assert.tPocket(model), bindingField.field)
    case 'hole-binding-field':
      if (narrowers.is.hole(model)) {
        return getField(model, bindingField.field)
      }
      throw new Error(`Expected a hole: ${bindingField.modelId}`)
    case 'component-bounds-stitch-line-binding-field':
      return getField(narrowers.assert.componentBoundsStitchLine(model), bindingField.field)
    case 't-pocket-stitch-line-binding-field':
      return getField(narrowers.assert.tPocketStitchLine(model), bindingField.field)
    case 'recessed-binding-field':
      if (narrowers.is.pocketOpening(model) && narrowers.is.recessedPocketOpening(model)) {
        return getField(model, bindingField.field)
      }
      throw new Error(`Expected a recessed pocket opening: ${bindingField.modelId}`)
    case 'slanted-binding-field':
      if (narrowers.is.pocketOpening(model) && narrowers.is.slantedPocketOpening(model)) {
        return getField(model, bindingField.field)
      }
      throw new Error(`Expected a slanted pocket opening: ${bindingField.modelId}`)
    case 'optical-illusion-binding-field':
      if (narrowers.is.pocketOpening(model) && narrowers.is.opticalIllusionPocketOpening(model)) {
        return getField(model, bindingField.field)
      }
      throw new Error(`Expected an optical illusion pocket opening: ${bindingField.modelId}`)
  }
}

const isCompatibleValue = (group: BindingCompatibilityGroupSchema, value: BindingValueSchema): boolean => {
  switch (group) {
    case 'number':
      return typeof value === 'number'
    case 'string':
    case 'reference:pocket-opening':
      return typeof value === 'string'
    case 'string[]':
      return Array.isArray(value)
    case 'boolean':
      return typeof value === 'boolean'
    case 'field:stitch-margin':
    case 'field:stitch-hole-length':
    case 'field:stitch-hole-distance':
    case 'field:stitch-hole-thickness':
    case 'field:stitch-line-thickness':
      return !isDefined(value) || typeof value === 'number'
    case 'enum:anchor':
      return value === 'start' || value === 'middle' || value === 'end'
    case 'enum:layout-orientation':
      return value === 'horizontal' || value === 'vertical'
    case 'enum:pocket-orientation':
      return value === 'up' || value === 'down' || value === 'left' || value === 'right'
    case 'enum:pocket-opening-side':
      return value === 'start' || value === 'end'
    case 'enum:stitch-direction':
      return value === 'start-to-end' || value === 'end-to-start'
  }
}

function assertFieldValue<Model extends ModelObjectSchema, Field extends keyof Model & BindingFieldNameSchema>(
  model: Model,
  field: Field,
  value: BindingValueSchema,
): asserts value is Model[Field] & BindingValueSchema {
  const group: BindingCompatibilityGroupSchema | undefined = bindingFieldCompatibility[model.type][field]
  if (!isDefined(group) || !isCompatibleValue(group, value)) {
    throw new Error(`Incompatible binding value for ${model.type}.${field}`)
  }
}

const setField = <Model extends ModelObjectSchema, Field extends keyof Model & BindingFieldNameSchema>(
  model: Model,
  field: Field,
  value: BindingValueSchema,
): Model => {
  const unchanged = areBindingValuesEqual(getField(model, field), value)
  // Give each updated field its own array without allocating one for an unchanged field.
  const updatedValue = !unchanged && Array.isArray(value) ? [...value] : value
  // Validate even on a no-op, and narrow the exact value that will be assigned.
  assertFieldValue(model, field, updatedValue)
  if (unchanged) {
    return model
  }
  const updated = { ...model }
  if (isDefined(updatedValue)) {
    updated[field] = updatedValue
  } else {
    delete updated[field]
  }
  return updated
}

export const setBindingFieldValue = (
  assembly: AssemblySchema,
  bindingField: BindingFieldSchema,
  value: BindingValueSchema,
): AssemblySchema => {
  const model = accessors.assembly(assembly).binding.model(bindingField)
  let updated: ModelObjectSchema
  switch (bindingField.type) {
    case 'pocket-item-binding-field':
      updated = setField(narrowers.assert.pocketItem(model), bindingField.field, value)
      break
    case 'root-panel-face-binding-field':
      updated = setField(narrowers.assert.rootPanelFace(model), bindingField.field, value)
      break
    case 'root-panel-binding-field':
      updated = setField(narrowers.assert.rootPanel(model), bindingField.field, value)
      break
    case 'guide-binding-field':
      updated = setField(narrowers.assert.guide(model), bindingField.field, value)
      break
    case 'panel-binding-field':
      updated = setField(narrowers.assert.panel(model), bindingField.field, value)
      break
    case 'pocket-cluster-binding-field':
      updated = setField(narrowers.assert.pocketCluster(model), bindingField.field, value)
      break
    case 'front-pocket-binding-field':
      updated = setField(narrowers.assert.frontPocket(model), bindingField.field, value)
      break
    case 't-pocket-binding-field':
      updated = setField(narrowers.assert.tPocket(model), bindingField.field, value)
      break
    case 'hole-binding-field':
      updated = setField(accessors.assembly(assembly).hole.byId(bindingField.modelId), bindingField.field, value)
      break
    case 'component-bounds-stitch-line-binding-field':
      updated = setField(narrowers.assert.componentBoundsStitchLine(model), bindingField.field, value)
      break
    case 't-pocket-stitch-line-binding-field':
      updated = setField(narrowers.assert.tPocketStitchLine(model), bindingField.field, value)
      break
    case 'recessed-binding-field':
      if (!narrowers.is.pocketOpening(model) || !narrowers.is.recessedPocketOpening(model)) {
        throw new Error(`Expected a recessed pocket opening: ${bindingField.modelId}`)
      }
      updated = setField(model, bindingField.field, value)
      break
    case 'slanted-binding-field':
      if (!narrowers.is.pocketOpening(model) || !narrowers.is.slantedPocketOpening(model)) {
        throw new Error(`Expected a slanted pocket opening: ${bindingField.modelId}`)
      }
      updated = setField(model, bindingField.field, value)
      break
    case 'optical-illusion-binding-field':
      if (!narrowers.is.pocketOpening(model) || !narrowers.is.opticalIllusionPocketOpening(model)) {
        throw new Error(`Expected an optical illusion pocket opening: ${bindingField.modelId}`)
      }
      updated = setField(model, bindingField.field, value)
      break
  }
  if (updated === model) {
    return assembly
  }
  return replaceModel(assembly, updated)
}

const replaceModel = (assembly: AssemblySchema, updated: ModelObjectSchema): AssemblySchema => {
  switch (updated.type) {
    case 'root-panel-face':
    case 'root-panel':
    case 'guide':
    case 'panel':
    case 'pocket-cluster':
    case 'front-pocket':
    case 't-pocket':
      return {
        ...assembly,
        components: { ...assembly.components, [updated.id]: updated },
      }
    case 'pocket-item':
      return { ...assembly, pocketItems: { ...assembly.pocketItems, [updated.id]: updated } }
    case 'hole':
      return {
        ...assembly,
        holes: assembly.holes.map((hole) => (hole.id === updated.id ? updated : hole)),
      }
    case 'component-bounds-stitch-line':
    case 't-pocket-stitch-line':
      return {
        ...assembly,
        stitchLines: assembly.stitchLines.map((stitchLine) => (stitchLine.id === updated.id ? updated : stitchLine)),
      }
    case 'straight':
    case 'recessed':
    case 'slanted':
    case 'optical-illusion':
      return {
        ...assembly,
        pocketOpenings: { ...assembly.pocketOpenings, [updated.id]: updated },
      }
  }
}
