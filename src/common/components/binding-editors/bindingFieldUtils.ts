import type { BindingFieldNameSchema, BindingSchema } from '../../schemas/bindings'
import type { TranslationSchema } from '../../translations/translationSchema'

export type BindingFieldAdderState = {
  modelId: string | undefined
  property: BindingFieldNameSchema | undefined
}

export const getBindingFieldLabel = (field: BindingFieldNameSchema, t: TranslationSchema): string =>
  t.project.editors.enums.bindings.fields[field]

export const getBindingLabel = (binding: BindingSchema, t: TranslationSchema): string => {
  if (binding.fields.length === 0) {
    return t.project.editors.sections.bindings.empty
  }

  const counts = new Map<BindingFieldNameSchema, number>()
  for (const field of binding.fields) {
    counts.set(field.field, (counts.get(field.field) ?? 0) + 1)
  }

  return Array.from(counts, ([field, count]) => {
    const label = getBindingFieldLabel(field, t)
    return count > 1 ? `${label} (${count})` : label
  }).join(', ')
}
