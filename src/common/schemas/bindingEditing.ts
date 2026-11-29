import type {
  BindingFieldBlockReasonSchema,
  BindingFieldNameSchema,
  BindingFieldSchema,
  BindingSchema,
} from './bindings'
import type { BindingFieldInputSchema } from './factory'
import type { ModelObjectSchema } from './modelObject'

// 1. Current binding state

export type BindingPropertyBlockerSchema = {
  model: ModelObjectSchema
  autoReason: BindingFieldBlockReasonSchema
}

export type CommonBindingPropertySchema = {
  field: BindingFieldNameSchema
  fields: BindingFieldInputSchema[]
  checked: boolean | 'indeterminate'
  bindings: BindingSchema[]
  blockers: BindingPropertyBlockerSchema[]
}

// 2. User intent

export type BindingPropertyActionSchema = 'bind' | 'unbind'

export type BindingPropertyChangeSchema = {
  field: BindingFieldNameSchema
  action: BindingPropertyActionSchema
}

export type BindingPropertyEditSchema = {
  field: BindingFieldNameSchema
  action: BindingPropertyActionSchema
  fields: BindingFieldInputSchema[]
}

// 3. Planned binding changes and their effects

export type BindingInputSchema = {
  type: BindingSchema['type']
  fields: BindingFieldInputSchema[]
}

export type BindingPropertyEffectSchema = {
  field: BindingFieldNameSchema
  externalDisconnections: BindingFieldSchema[]
  internalDisconnections: BindingFieldSchema[]
}

export type BindingEditPlanSchema = {
  bindings: Record<string, BindingSchema>
  newBindings: BindingInputSchema[]
  effects: BindingPropertyEffectSchema[]
}
