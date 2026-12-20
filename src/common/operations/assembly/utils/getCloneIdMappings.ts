import type { BindingFieldSchema } from '../../../schemas/bindings'
import type { IdGeneratorSchema, IdPrefixSchema } from '../../../schemas/idGenerator'
import type { AssemblyItemSchema, AssemblySchema } from '../../../schemas/subProject'
import { getAssemblyIds } from '../../../utils/idCollectorUtils'

export const getCloneIdMappings = (
  assembly: AssemblySchema,
  idGenerator: IdGeneratorSchema,
): Record<string, string> => {
  const ids = getAssemblyIds(assembly)

  const entries: [string, string][] = [
    [assembly.id, idGenerator.get('assembly', ids)],
    ...Object.values(assembly.bindings).flatMap((binding): [string, string][] => [
      [binding.id, idGenerator.getAndForbid(getModelIdPrefix(binding), ids)],
      ...binding.fields.map((field): [string, string] => [
        field.id,
        idGenerator.getAndForbid(getModelIdPrefix(field), ids),
      ]),
    ]),
    ...Object.values(assembly.components).map((component): [string, string] => [
      component.id,
      idGenerator.getAndForbid(getModelIdPrefix(component), ids),
    ]),
    ...assembly.holes.map((hole): [string, string] => [hole.id, idGenerator.getAndForbid(getModelIdPrefix(hole), ids)]),
    ...assembly.stitchLines.map((stitchLine): [string, string] => [
      stitchLine.id,
      idGenerator.getAndForbid(getModelIdPrefix(stitchLine), ids),
    ]),
    ...Object.values(assembly.pocketItems).map((item): [string, string] => [
      item.id,
      idGenerator.getAndForbid('pocket-item', ids),
    ]),
    ...Object.values(assembly.pocketOpenings).map((opening): [string, string] => [
      opening.id,
      idGenerator.getAndForbid(getModelIdPrefix(opening), ids),
    ]),
  ]
  const idMappings = Object.fromEntries(entries)
  if (Object.keys(idMappings).length !== entries.length) {
    throw new Error('Duplicate source IDs in clone mapping')
  }
  return idMappings
}

const getModelIdPrefix = (model: AssemblyItemSchema | BindingFieldSchema): IdPrefixSchema => {
  switch (model.type) {
    case 'straight':
      return 'straight-pocket-opening'
    case 'recessed':
      return 'recessed-pocket-opening'
    case 'slanted':
      return 'slanted-pocket-opening'
    case 'optical-illusion':
      return 'optical-illusion-pocket-opening'
    default:
      return model.type
  }
}
