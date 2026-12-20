import type { BindingFieldSchema, BindingSchema } from '../../../schemas/bindings'
import type { ComponentSchema } from '../../../schemas/components'
import type { HoleSchema } from '../../../schemas/hole'
import type { CloneComponentParamsSchema, CloneRelatedModelSchema } from '../../../schemas/operations'
import type { PocketItemSchema } from '../../../schemas/pocketItem'
import type { PocketOpeningSchema } from '../../../schemas/pocketOpening'
import type { StitchLineSchema } from '../../../schemas/stitching'
import type { AssemblySchema } from '../../../schemas/subProject'
import { accessors } from '../../../utils/accessors'
import { isDefined } from '../../../utils/isDefined'
import { narrowers } from '../../../utils/narrowers'

export type CloneComponentRow = {
  component: ComponentSchema
  disabled: boolean
}

export type CloneBindingRow = {
  binding: BindingSchema
  fields: BindingFieldSchema[]
  canAddToExisting: boolean
  canBindSeparately: boolean
}

export type CloneComponentSelection = {
  valid: boolean
  components: CloneComponentRow[]
  holes: HoleSchema[]
  stitchLines: StitchLineSchema[]
  pocketOpenings: PocketOpeningSchema[]
  pocketItems: PocketItemSchema[]
  bindings: CloneBindingRow[]
  clonedModelIds: Set<string>
}

export const createCloneComponentParams = (assembly: AssemblySchema, rootId: string): CloneComponentParamsSchema =>
  normalizeCloneComponentParams(assembly, {
    rootId,
    children: {},
    holes: {},
    stitchLines: {},
    pocketOpenings: {},
    pocketItems: {},
    bindings: {},
  })

export const normalizeCloneComponentParams = (
  assembly: AssemblySchema,
  params: CloneComponentParamsSchema,
): CloneComponentParamsSchema => {
  const components = collectComponents(assembly, params.rootId)
  const children: Record<string, CloneRelatedModelSchema> = {}
  const clonedModelIds = new Set<string>([params.rootId])
  const accessor = accessors.assembly(assembly)
  for (const component of components ?? []) {
    if (component.id === params.rootId) {
      continue
    }
    const parent = accessor.component.parent(component.id)
    const parentCloned = clonedModelIds.has(parent.id)
    const required = narrowers.is.frontPocket(component) && narrowers.is.pocketCluster(parent)
    const action = !parentCloned ? 'ignore' : required ? 'clone' : (params.children[component.id]?.action ?? 'clone')
    children[component.id] = { action }
    if (action === 'clone') {
      clonedModelIds.add(component.id)
    }
  }
  const holes = normalizeRelatedModels(
    assembly.holes.filter((hole) => clonedModelIds.has(hole.componentId)),
    params.holes,
    clonedModelIds,
  )
  const stitchLines = normalizeRelatedModels(
    assembly.stitchLines.filter((stitchLine) => clonedModelIds.has(stitchLine.targetId)),
    params.stitchLines,
    clonedModelIds,
  )
  const pocketOpenings: CloneComponentParamsSchema['pocketOpenings'] = {}
  const pocketItems: CloneComponentParamsSchema['pocketItems'] = {}
  for (const component of components ?? []) {
    if (!clonedModelIds.has(component.id) || !narrowers.is.pocket(component)) {
      continue
    }
    for (const itemId of component.itemIds) {
      if (isDefined(accessor.optional.pocketItem.byId(itemId))) {
        pocketItems[itemId] = { action: params.pocketItems[itemId]?.action ?? 'keep-original' }
      }
    }
    const opening = accessor.optional.pocketOpening.byId(component.openingId)
    if (!isDefined(opening)) {
      continue
    }
    const action = params.pocketOpenings[opening.id]?.action ?? 'keep-original'
    pocketOpenings[opening.id] = { action }
    if (action === 'clone') {
      clonedModelIds.add(opening.id)
    }
  }
  const normalized: CloneComponentParamsSchema = {
    rootId: params.rootId,
    children,
    holes,
    stitchLines,
    pocketOpenings,
    pocketItems,
    bindings: {},
  }
  for (const row of getBindingRows(assembly, normalized, clonedModelIds)) {
    const action = params.bindings[row.binding.id]?.action ?? 'ignore'
    normalized.bindings[row.binding.id] = {
      action:
        (action === 'add-to-existing' && !row.canAddToExisting) ||
        (action === 'bind-separately' && !row.canBindSeparately)
          ? 'ignore'
          : action,
    }
  }
  return normalized
}

export const getCloneComponentSelection = (
  assembly: AssemblySchema,
  params: CloneComponentParamsSchema,
): CloneComponentSelection => {
  const normalized = normalizeCloneComponentParams(assembly, params)
  const components = collectComponents(assembly, normalized.rootId)
  const accessor = accessors.assembly(assembly)
  const clonedModelIds = new Set<string>([normalized.rootId])
  for (const record of [normalized.children, normalized.holes, normalized.stitchLines, normalized.pocketOpenings]) {
    for (const [id, value] of Object.entries(record)) {
      if (value.action === 'clone') {
        clonedModelIds.add(id)
      }
    }
  }
  return {
    valid: isDefined(components),
    components: (components ?? []).map((component): CloneComponentRow => {
      const parent = accessor.optional.component.parent(component.id)
      return {
        component,
        disabled:
          component.id === normalized.rootId ||
          (isDefined(parent) &&
            (!clonedModelIds.has(parent.id) ||
              (narrowers.is.pocketCluster(parent) && narrowers.is.frontPocket(component)))),
      }
    }),
    holes: assembly.holes.filter((hole) => isDefined(normalized.holes[hole.id])),
    stitchLines: assembly.stitchLines.filter((stitchLine) => isDefined(normalized.stitchLines[stitchLine.id])),
    pocketOpenings: Object.values(assembly.pocketOpenings).filter((opening) =>
      isDefined(normalized.pocketOpenings[opening.id]),
    ),
    pocketItems: Object.keys(normalized.pocketItems).map(accessor.optional.pocketItem.byId).filter(isDefined),
    bindings: getBindingRows(assembly, normalized, clonedModelIds),
    clonedModelIds,
  }
}

const collectComponents = (assembly: AssemblySchema, rootId: string): ComponentSchema[] | undefined => {
  const accessor = accessors.assembly(assembly)
  const visited = new Set<string>()
  const components: ComponentSchema[] = []
  const visit = (id: string): boolean => {
    const component = accessor.optional.component.byId(id)
    if (!isDefined(component) || visited.has(id)) {
      return false
    }
    visited.add(id)
    components.push(component)
    for (const childId of accessors.assembly(assembly).component.childIds(component.id)) {
      if (!visit(childId)) {
        return false
      }
    }
    return true
  }
  return visit(rootId) ? components : undefined
}

const normalizeRelatedModels = (
  models: (HoleSchema | StitchLineSchema)[],
  previous: Record<string, CloneRelatedModelSchema>,
  clonedModelIds: Set<string>,
): Record<string, CloneRelatedModelSchema> => {
  const result: Record<string, CloneRelatedModelSchema> = {}
  for (const model of models) {
    const action = previous[model.id]?.action ?? 'clone'
    result[model.id] = { action }
    if (action === 'clone') {
      clonedModelIds.add(model.id)
    }
  }
  return result
}

const getBindingRows = (
  assembly: AssemblySchema,
  params: CloneComponentParamsSchema,
  clonedModelIds: ReadonlySet<string>,
): CloneBindingRow[] => {
  const accessor = accessors.assembly(assembly)
  const rows: CloneBindingRow[] = []
  for (const binding of Object.values(assembly.bindings)) {
    const fields = binding.fields.filter(
      (field) => clonedModelIds.has(field.modelId) && isDefined(accessor.optional.binding.model(field)),
    )
    if (fields.length === 0) {
      continue
    }
    const openingConflict = fields.some((field) => {
      if (field.field !== 'openingId') {
        return false
      }
      const component = accessor.optional.component.pocket(field.modelId)
      if (!isDefined(component)) {
        return false
      }
      const action = params.pocketOpenings[component.openingId]?.action
      return (
        action === 'clone' || (action === 'set-to-default' && component.openingId !== assembly.defaultPocketOpening)
      )
    })
    rows.push({ binding, fields, canAddToExisting: !openingConflict, canBindSeparately: fields.length >= 2 })
  }
  return rows
}
