import type { BindingFieldSchema, BindingSchema } from '../../schemas/bindings'
import type { ComponentSchema } from '../../schemas/components'
import type { NameGeneratorSchema } from '../../schemas/idGenerator'
import type { PocketOpeningSchema } from '../../schemas/pocketOpening'
import type { ProjectSchema } from '../../schemas/project'
import type { AssemblySchema } from '../../schemas/subProject'
import { accessors } from '../../utils/accessors'
import { isDefined } from '../../utils/isDefined'
import { narrowers } from '../../utils/narrowers'
import { IdGenerator } from '../../utils/random/IdGenerator'
import { cloneComponentTree } from '../assembly/utils/cloneComponentTree'
import { getCloneIdMappings } from '../assembly/utils/getCloneIdMappings'

export type CloneAssemblyParams = {
  nameGenerator: NameGeneratorSchema
  assembly: AssemblySchema
}

export const cloneAssembly = (
  project: ProjectSchema,
  { assembly: sourceAssembly, nameGenerator }: CloneAssemblyParams,
): ProjectSchema => {
  const sourceRootPanel = accessors.assembly(sourceAssembly).optional.component.rootPanel()

  if (!isDefined(sourceRootPanel)) {
    return project
  }

  const idMappings = getCloneIdMappings(sourceAssembly, new IdGenerator())
  const cloneResult = cloneComponentTree({
    assembly: sourceAssembly,
    componentId: sourceAssembly.root,
    settings: { cloneComponentTree: true, cloneHoles: true, cloneStitchLines: true },
    idMappings,
    nameGenerator,
    preserveNames: true,
  })

  if (!isDefined(cloneResult)) {
    return project
  }

  const clonedRoot = narrowers.assert.rootPanel(cloneResult.clonedComponents[cloneResult.clonedRootId])

  if (!isDefined(clonedRoot)) {
    return project
  }

  const usedRootNames = new Set(
    project.subProjects
      .filter(narrowers.is.assembly)
      .map((assembly) => accessors.assembly(assembly).optional.component.rootPanel())
      .filter(isDefined)
      .map((root) => root.name),
  )
  const rootName = nameGenerator.getByBaseName(sourceRootPanel.name, usedRootNames)
  const components = Object.fromEntries(
    Object.values(cloneResult.clonedComponents).map((component): [string, ComponentSchema] => [
      component.id,
      narrowers.is.pocket(component)
        ? {
            ...component,
            openingId: idMappings[component.openingId],
            itemIds: component.itemIds.map((id) => idMappings[id]),
          }
        : component,
    ]),
  )

  return {
    ...project,
    subProjects: [
      ...project.subProjects,
      {
        type: 'assembly',
        components: {
          ...components,
          [cloneResult.clonedRootId]: {
            ...clonedRoot,
            name: rootName,
          },
        },
        bindings: Object.fromEntries(
          Object.values(sourceAssembly.bindings).map((binding): [string, BindingSchema] => [
            idMappings[binding.id],
            {
              ...binding,
              id: idMappings[binding.id],
              fields: binding.fields.map(
                (field): BindingFieldSchema => ({
                  ...field,
                  id: idMappings[field.id],
                  modelId: idMappings[field.modelId],
                }),
              ),
            },
          ]),
        ),
        holes: cloneResult.clonedHoles,
        id: idMappings[sourceAssembly.id],
        root: cloneResult.clonedRootId,
        stitchLines: cloneResult.clonedStitchLines,
        defaultPocketOpening: idMappings[sourceAssembly.defaultPocketOpening],
        pocketItems: Object.fromEntries(
          Object.values(sourceAssembly.pocketItems).map((item) => [
            idMappings[item.id],
            { ...item, id: idMappings[item.id] },
          ]),
        ),
        pocketOpenings: Object.fromEntries(
          Object.values(sourceAssembly.pocketOpenings).map((opening): [string, PocketOpeningSchema] => [
            idMappings[opening.id],
            { ...opening, id: idMappings[opening.id] },
          ]),
        ),
      },
    ],
  }
}
