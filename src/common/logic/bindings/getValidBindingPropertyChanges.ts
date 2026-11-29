import type { BindingPropertyChangeSchema, CommonBindingPropertySchema } from '../../schemas/bindingEditing'

export const getValidBindingPropertyChanges = (
  properties: CommonBindingPropertySchema[],
  changes: BindingPropertyChangeSchema[],
): BindingPropertyChangeSchema[] =>
  changes.filter((change) =>
    properties.some((property) => property.field === change.field && property.blockers.length === 0),
  )
