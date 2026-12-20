import { query } from 'jsonpathly'
import { pocketItemTemplates } from '../../data/pocketItemTemplates'
import type { MigrationSchema, ProjectMigrationContextSchema } from '../../schemas/migration'
import type { PocketItemTemplateSchema } from '../../schemas/pocketItemTemplate'
import { has } from '../../utils/has'
import { isDefined } from '../../utils/isDefined'
import { isRecord } from '../../utils/isRecord'
import { IdGenerator } from '../../utils/random/IdGenerator'

/**
 * Extract independent pocket contents from catalogue references.
 *
 * Schema changes:
 * - Added PocketItemSchema and its ModelObjectSchema alternative.
 * - Added AssemblySchema.pocketItems (Record<string, PocketItemSchema>).
 * - Replaced HasPocketItemSchema.itemId (optional catalogue ID) with itemIds (string[]).
 * - Removed HasPocketItemSchema.itemOrientation ('landscape' | 'portrait').
 * - Removed itemId and itemOrientation from pocket binding fields.
 * - Added PocketItemBindingFieldSchema to BindingFieldSchema for dimensions and corner radii.
 * - Added itemIds to front-pocket and T-pocket binding fields.
 *
 * Data changes:
 * - Within each assembly, equal catalogue ID/orientation pairs share one item.
 * - Unknown catalogue IDs produce empty contents. Portrait items swap dimensions.
 * - Bindings containing a removed field are deleted in their entirety.
 */
export const v002_extractPocketItems: MigrationSchema<ProjectMigrationContextSchema> = {
  $version: 2,
  migrate: (project, context) => {
    const assemblyResults = query(project, '$.subProjects[?@.type == "assembly"]', { returnArray: true })
    if (!Array.isArray(assemblyResults)) {
      throw new Error('Cannot migrate project: expected assembly query results')
    }
    for (const assembly of assemblyResults.filter(isRecord)) {
      migratePocketItemReferences(assembly, context)
      removeInvalidBindings(assembly)
    }
    project.$version = 2
  },
}

const migratePocketItemReferences = (
  assembly: Record<string, unknown>,
  context: ProjectMigrationContextSchema,
): void => {
  if (assembly.type !== 'assembly' || !isRecord(assembly.components)) {
    throw new Error('Cannot migrate assembly: expected an assembly with a component record')
  }
  const existingIds = query(assembly, '$..id', { returnArray: true })
  if (!Array.isArray(existingIds)) {
    throw new Error('Cannot migrate assembly: expected ID query results')
  }
  const forbiddenIds = new Set<string>(existingIds.filter((id): id is string => typeof id === 'string'))
  const idGenerator = new IdGenerator()
  const templates: Record<string, PocketItemTemplateSchema> = pocketItemTemplates
  const { t } = context
  const pocketItems: Record<string, unknown> = {}
  const itemIdsByTemplateAndOrientation: Record<string, string> = {}
  const pocketResults = query(assembly, '$.components[?@.type == "front-pocket" || @.type == "t-pocket"]', {
    returnArray: true,
  })
  if (!Array.isArray(pocketResults)) {
    throw new Error('Cannot migrate assembly: expected pocket query results')
  }
  for (const pocket of pocketResults.filter(isRecord)) {
    const itemId = pocket.itemId
    const orientation = pocket.itemOrientation
    const itemIds: string[] = []
    pocket.itemIds = itemIds

    delete pocket.itemId
    delete pocket.itemOrientation

    if (!isDefined(itemId)) {
      continue
    }
    if (typeof itemId !== 'string') {
      throw new Error('Cannot migrate pocket: expected a string itemId')
    }

    const template = has(templates, itemId) ? templates[itemId] : undefined

    if (!isDefined(template)) {
      continue
    }

    if (orientation !== 'landscape' && orientation !== 'portrait') {
      throw new Error('Cannot migrate pocket: expected landscape or portrait itemOrientation')
    }

    const key = `${itemId}:${orientation}`
    const existingId = itemIdsByTemplateAndOrientation[key]

    if (isDefined(existingId)) {
      itemIds.push(existingId)
      continue
    }

    if (typeof template.width !== 'number' || typeof template.height !== 'number') {
      throw new Error('Cannot migrate pocket: expected numeric template dimensions')
    }

    const id = idGenerator.getAndForbid('pocket-item', forbiddenIds)

    const item: Record<string, unknown> = {
      type: 'pocket-item',
      id,
      name: `${itemId} (${t.project.editors.enums.components.itemOrientation[orientation].toLowerCase()})`,
      width: orientation === 'landscape' ? template.width : template.height,
      height: orientation === 'landscape' ? template.height : template.width,
      topLeftRadius: template.topLeftRadius ?? 0,
      topRightRadius: template.topRightRadius ?? 0,
      bottomLeftRadius: template.bottomLeftRadius ?? 0,
      bottomRightRadius: template.bottomRightRadius ?? 0,
    }

    pocketItems[id] = item
    itemIdsByTemplateAndOrientation[key] = id
    itemIds.push(id)
  }
  assembly.pocketItems = pocketItems
}

const removeInvalidBindings = (assembly: Record<string, unknown>): void => {
  if (!isRecord(assembly.bindings)) {
    throw new Error('Cannot migrate assembly: expected a binding record')
  }
  for (const [id, binding] of Object.entries(assembly.bindings)) {
    if (!isRecord(binding) || !Array.isArray(binding.fields)) {
      throw new Error('Cannot migrate assembly: expected binding fields')
    }
    const hasRemovedField = binding.fields.some((field: unknown) => {
      if (!isRecord(field)) {
        throw new Error('Cannot migrate binding: expected a field record')
      }
      return (
        (field.type === 'front-pocket-binding-field' || field.type === 't-pocket-binding-field') &&
        (field.field === 'itemId' || field.field === 'itemOrientation')
      )
    })
    if (hasRemovedField) {
      delete assembly.bindings[id]
    }
  }
}
