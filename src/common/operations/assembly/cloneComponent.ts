import type { BindingFieldSchema, BindingSchema } from '../../schemas/bindings'
import type { ComponentSchema } from '../../schemas/components'
import type { HoleSchema } from '../../schemas/hole'
import type { NameGeneratorSchema } from '../../schemas/idGenerator'
import type {
  BaseAssemblyOperationParamsSchema,
  CloneComponentOperationResultSchema,
  CloneComponentParamsSchema,
  CloneSectionKey,
} from '../../schemas/operations'
import type { PocketOpeningSchema } from '../../schemas/pocketOpening'
import type { StitchLineSchema } from '../../schemas/stitching'
import type { AssemblySchema } from '../../schemas/subProject'
import { accessors } from '../../utils/accessors'
import { isDefined } from '../../utils/isDefined'
import { narrowers } from '../../utils/narrowers'
import { cloneActionsBySection } from './utils/cloneComponentActions'
import {
  getCloneComponentSelection,
  normalizeCloneComponentParams,
  type CloneComponentSelection,
} from './utils/cloneComponentSelection'
import { canCloneComponent } from './utils/componentRules'
import { getCloneIdMappings } from './utils/getCloneIdMappings'

export const cloneComponent = (
  { assembly, id: idGenerator, name: nameGenerator }: BaseAssemblyOperationParamsSchema,
  params: CloneComponentParamsSchema,
): CloneComponentOperationResultSchema => {
  const accessor = accessors.assembly(assembly)
  const source = accessor.optional.component.byId(params.rootId)
  if (!isDefined(source) || !canCloneComponent(source)) {
    return { assembly }
  }
  const parent = accessor.optional.component.parent(source.id)
  if (!isDefined(parent) || narrowers.is.rootPanel(parent)) {
    return { assembly }
  }
  const sourceIndex = parent.children.indexOf(source.id)
  const normalized = normalizeCloneComponentParams(assembly, params)
  const selection = getCloneComponentSelection(assembly, normalized)
  if (sourceIndex < 0 || !selection.valid) {
    return { assembly }
  }
  assertValidCloneActions(params, normalized)
  const idMappings = getCloneIdMappings(assembly, idGenerator)
  const clonedComponents = cloneSelectedComponents(assembly, normalized, selection, idMappings, nameGenerator)
  // TODO: Return IDs for cloned models and updated bindings.
  return {
    assembly: {
      ...assembly,
      components: {
        ...assembly.components,
        ...clonedComponents,
        [parent.id]: {
          ...parent,
          children: [
            ...parent.children.slice(0, sourceIndex + 1),
            idMappings[source.id],
            ...parent.children.slice(sourceIndex + 1),
          ],
        },
      },
      holes: cloneSelectedHoles(assembly, selection, idMappings, nameGenerator),
      stitchLines: cloneSelectedStitchLines(assembly, selection, idMappings, nameGenerator),
      pocketOpenings: cloneSelectedOpenings(assembly, selection, idMappings, nameGenerator),
      bindings: cloneSelectedBindings(assembly, normalized, selection, idMappings),
    },
  }
}

const assertValidCloneActions = (params: CloneComponentParamsSchema, normalized: CloneComponentParamsSchema): void => {
  for (const section of Object.keys(cloneActionsBySection) as CloneSectionKey[]) {
    for (const [id, { action }] of Object.entries(params[section])) {
      const isAvailableInSection = cloneActionsBySection[section].includes(action)
      const skipsRequiredComponent =
        section === 'children' &&
        action === 'skip' &&
        (id === params.rootId || normalized.children[id]?.action === 'clone')
      const hasUnavailableBindingAction =
        section === 'bindings' && action !== 'skip' && normalized.bindings[id]?.action !== action
      if (!isAvailableInSection || skipsRequiredComponent || hasUnavailableBindingAction) {
        throw new Error(`Invalid clone action "${action}" for ${section} "${id}"`)
      }
    }
  }
}

const cloneSelectedComponents = (
  assembly: AssemblySchema,
  params: CloneComponentParamsSchema,
  selection: CloneComponentSelection,
  idMappings: Readonly<Record<string, string>>,
  nameGenerator: NameGeneratorSchema,
): Record<string, ComponentSchema> => {
  const usedNames = accessors.assembly(assembly).component.names()
  const result: Record<string, ComponentSchema> = {}
  for (const { component } of selection.components) {
    if (!selection.clonedModelIds.has(component.id)) {
      continue
    }
    if (narrowers.is.rootPanel(component) || narrowers.is.rootPanelFace(component)) {
      continue
    }
    const cloned: ComponentSchema = {
      ...component,
      id: idMappings[component.id],
      name: nameGenerator.getByBaseNameAndForbid(component.name, usedNames),
      children: component.children.filter((id) => selection.clonedModelIds.has(id)).map((id) => idMappings[id]),
    }
    result[cloned.id] = narrowers.is.pocket(cloned)
      ? {
          ...cloned,
          itemIds: cloned.itemIds.filter((itemId) => params.pocketItems[itemId]?.action !== 'skip'),
          openingId: getClonedOpeningId(assembly, params, cloned.openingId, idMappings),
        }
      : cloned
  }
  return result
}

const getClonedOpeningId = (
  assembly: AssemblySchema,
  params: CloneComponentParamsSchema,
  openingId: string,
  idMappings: Readonly<Record<string, string>>,
): string => {
  switch (params.pocketOpenings[openingId]?.action) {
    case 'clone':
      return idMappings[openingId]
    case 'skip':
      return accessors.assembly(assembly).pocketOpening.defaultOpening().id
    case 'original':
    default:
      return openingId
  }
}

const cloneSelectedHoles = (
  assembly: AssemblySchema,
  selection: CloneComponentSelection,
  idMappings: Readonly<Record<string, string>>,
  nameGenerator: NameGeneratorSchema,
): HoleSchema[] => {
  const usedNames = accessors.assembly(assembly).hole.names()
  const cloned = selection.holes
    .filter((hole) => selection.clonedModelIds.has(hole.id))
    .map(
      (hole): HoleSchema => ({
        ...hole,
        id: idMappings[hole.id],
        componentId: idMappings[hole.componentId],
        name: nameGenerator.getByBaseNameAndForbid(hole.name, usedNames),
      }),
    )
  return cloned.length === 0 ? assembly.holes : [...assembly.holes, ...cloned]
}

const cloneSelectedStitchLines = (
  assembly: AssemblySchema,
  selection: CloneComponentSelection,
  idMappings: Readonly<Record<string, string>>,
  nameGenerator: NameGeneratorSchema,
): StitchLineSchema[] => {
  const usedNames = accessors.assembly(assembly).stitchLine.names()
  const cloned = selection.stitchLines
    .filter((stitchLine) => selection.clonedModelIds.has(stitchLine.id))
    .map(
      (stitchLine): StitchLineSchema => ({
        ...stitchLine,
        id: idMappings[stitchLine.id],
        targetId: idMappings[stitchLine.targetId],
        name: nameGenerator.getByBaseNameAndForbid(stitchLine.name, usedNames),
      }),
    )
  return cloned.length === 0 ? assembly.stitchLines : [...assembly.stitchLines, ...cloned]
}

const cloneSelectedOpenings = (
  assembly: AssemblySchema,
  selection: CloneComponentSelection,
  idMappings: Readonly<Record<string, string>>,
  nameGenerator: NameGeneratorSchema,
): Record<string, PocketOpeningSchema> => {
  const usedNames = accessors.assembly(assembly).pocketOpening.names()
  const cloned = selection.pocketOpenings
    .filter((opening) => selection.clonedModelIds.has(opening.id))
    .map(
      (opening): PocketOpeningSchema => ({
        ...opening,
        id: idMappings[opening.id],
        name: nameGenerator.getByBaseNameAndForbid(opening.name, usedNames),
      }),
    )
  return cloned.length === 0
    ? assembly.pocketOpenings
    : {
        ...assembly.pocketOpenings,
        ...Object.fromEntries(cloned.map((opening) => [opening.id, opening])),
      }
}

const cloneSelectedBindings = (
  assembly: AssemblySchema,
  params: CloneComponentParamsSchema,
  selection: CloneComponentSelection,
  idMappings: Readonly<Record<string, string>>,
): Record<string, BindingSchema> => {
  let bindings = assembly.bindings
  for (const row of selection.bindings) {
    const action = params.bindings[row.binding.id]?.action ?? 'skip'
    if (action === 'skip') {
      continue
    }
    const fields = row.fields.map(
      (field): BindingFieldSchema => ({ ...field, id: idMappings[field.id], modelId: idMappings[field.modelId] }),
    )
    switch (action) {
      case 'original': {
        bindings = {
          ...bindings,
          [row.binding.id]: { ...row.binding, fields: [...row.binding.fields, ...fields] },
        }
        break
      }
      case 'clone': {
        const id = idMappings[row.binding.id]
        bindings = { ...bindings, [id]: { ...row.binding, id, fields } }
        break
      }
    }
  }
  return bindings
}
