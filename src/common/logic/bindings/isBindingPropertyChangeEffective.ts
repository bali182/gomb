import type { BindingPropertyActionSchema } from '../../schemas/bindingEditing'
import type { BindingSchema } from '../../schemas/bindings'
import type { BindingFieldInputSchema } from '../../schemas/factory'
import { isDefined } from '../../utils/isDefined'

export const isBindingPropertyChangeEffective = (
  fields: BindingFieldInputSchema[],
  bindings: BindingSchema[],
  action: BindingPropertyActionSchema,
): boolean => {
  switch (action) {
    case 'unbind':
      return bindings.length > 0
    case 'bind': {
      const existing = bindings[0]
      return !(
        bindings.length === 1 &&
        isDefined(existing) &&
        existing.fields.length === fields.length &&
        existing.fields.every((member) =>
          fields.some((input) => input.modelId === member.modelId && input.field === member.field),
        )
      )
    }
  }
}
