import type { AssemblyAccessorSchema } from '../schemas/accessors'
import type { ModelObjectSchema } from '../schemas/modelObject'
import { isDefined } from './isDefined'
import { narrowers } from './narrowers'

export const getModelPath = (model: ModelObjectSchema, accessor: AssemblyAccessorSchema): ModelObjectSchema[] => {
  if (narrowers.is.pocketOpening(model) || narrowers.is.pocketItem(model)) {
    return [model]
  }
  if (narrowers.is.hole(model)) {
    return [...getModelPath(accessor.component.byId(model.componentId), accessor), model]
  }
  if (narrowers.is.stitchLine(model)) {
    const target =
      model.targetType === 'component' ? accessor.component.byId(model.targetId) : accessor.hole.byId(model.targetId)
    return [...getModelPath(target, accessor), model]
  }
  const path: ModelObjectSchema[] = [model]
  let parent = accessor.optional.component.parent(model.id)
  while (isDefined(parent)) {
    path.unshift(parent)
    parent = accessor.optional.component.parent(parent.id)
  }
  return path
}
