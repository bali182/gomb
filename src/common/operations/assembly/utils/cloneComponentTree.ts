import type { ComponentSchema } from '../../../schemas/components'
import type { HoleSchema } from '../../../schemas/hole'
import type { NameGeneratorSchema } from '../../../schemas/idGenerator'
import type { StitchLineSchema } from '../../../schemas/stitching'
import type { AssemblySchema } from '../../../schemas/subProject'
import { accessors } from '../../../utils/accessors'
import { isDefined } from '../../../utils/isDefined'
import { narrowers } from '../../../utils/narrowers'

export type CloneComponentSettings = {
  cloneComponentTree: boolean
  cloneHoles: boolean
  cloneStitchLines: boolean
}

export type CloneComponentTreeParams = {
  assembly: AssemblySchema
  componentId: string
  settings: CloneComponentSettings
  idMappings: Readonly<Record<string, string>>
  nameGenerator: NameGeneratorSchema
  preserveNames: boolean
}

export type CloneComponentTreeResult = {
  clonedRootId: string
  clonedComponents: Record<string, ComponentSchema>
  clonedHoles: HoleSchema[]
  clonedStitchLines: StitchLineSchema[]
}

export const cloneComponentTree = ({
  assembly,
  componentId,
  settings,
  idMappings,
  nameGenerator,
  preserveNames,
}: CloneComponentTreeParams): CloneComponentTreeResult | undefined => {
  const sourceComponent = accessors.assembly(assembly).optional.component.byId(componentId)

  if (!isDefined(sourceComponent)) {
    return undefined
  }

  const componentsToClone: ComponentSchema[] = []
  if (settings.cloneComponentTree) {
    if (!collectClonedComponents(assembly, sourceComponent, componentsToClone, new Set<string>())) {
      return undefined
    }
  } else {
    componentsToClone.push(sourceComponent)
  }

  const clonedRootId = idMappings[componentId]
  if (!isDefined(clonedRootId)) {
    return undefined
  }

  const componentIdsToClone = new Set(componentsToClone.map((component) => component.id))
  const holesToClone = settings.cloneHoles
    ? assembly.holes.filter((hole) => componentIdsToClone.has(hole.componentId))
    : []
  const holeIdsToClone = new Set(holesToClone.map((hole) => hole.id))
  const stitchLinesToClone = settings.cloneStitchLines
    ? assembly.stitchLines.filter((stitchLine) =>
        stitchLine.targetType === 'component'
          ? componentIdsToClone.has(stitchLine.targetId)
          : holeIdsToClone.has(stitchLine.targetId),
      )
    : []

  return {
    clonedRootId,
    clonedComponents: createComponentClones(
      assembly,
      componentsToClone,
      idMappings,
      settings,
      nameGenerator,
      preserveNames,
    ),
    clonedHoles: cloneHoles(assembly, holesToClone, idMappings, nameGenerator, preserveNames),
    clonedStitchLines: cloneStitchLines(
      assembly,
      stitchLinesToClone,
      componentIdsToClone,
      idMappings,
      nameGenerator,
      preserveNames,
    ),
  }
}

const collectClonedComponents = (
  assembly: AssemblySchema,
  component: ComponentSchema,
  collectedComponents: ComponentSchema[],
  visitedComponentIds: Set<string>,
): boolean => {
  if (visitedComponentIds.has(component.id)) {
    return false
  }

  visitedComponentIds.add(component.id)
  collectedComponents.push(component)

  const accessor = accessors.assembly(assembly)
  for (const childId of accessor.component.childIds(component.id)) {
    const child = accessor.optional.component.byId(childId)

    if (!isDefined(child) || !collectClonedComponents(assembly, child, collectedComponents, visitedComponentIds)) {
      return false
    }
  }

  return true
}

const createComponentClones = (
  assembly: AssemblySchema,
  componentsToClone: ComponentSchema[],
  idMappings: Readonly<Record<string, string>>,
  settings: CloneComponentSettings,
  nameGenerator: NameGeneratorSchema,
  preserveNames: boolean,
): Record<string, ComponentSchema> => {
  const usedNames = accessors.assembly(assembly).component.names()

  return Object.fromEntries(
    componentsToClone.map((sourceComponent): [string, ComponentSchema] => {
      const clonedName = preserveNames
        ? sourceComponent.name
        : nameGenerator.getByBaseNameAndForbid(sourceComponent.name, usedNames)
      const componentClone = createComponentClone(sourceComponent, idMappings, settings, clonedName)

      return [componentClone.id, componentClone]
    }),
  )
}

const createComponentClone = (
  sourceComponent: ComponentSchema,
  idMappings: Readonly<Record<string, string>>,
  settings: CloneComponentSettings,
  clonedComponentName: string,
): ComponentSchema => {
  const clonedComponentId = idMappings[sourceComponent.id]

  if (narrowers.is.rootPanel(sourceComponent)) {
    return {
      ...sourceComponent,
      id: clonedComponentId,
      name: clonedComponentName,
      frontFaceId: idMappings[sourceComponent.frontFaceId],
      backFaceId: idMappings[sourceComponent.backFaceId],
    }
  }
  return {
    ...sourceComponent,
    ...(narrowers.is.pocket(sourceComponent) ? { itemIds: [...sourceComponent.itemIds] } : {}),
    children: settings.cloneComponentTree ? sourceComponent.children.map((childId) => idMappings[childId]) : [],
    id: clonedComponentId,
    name: clonedComponentName,
  }
}

const cloneHoles = (
  assembly: AssemblySchema,
  holesToClone: HoleSchema[],
  idMappings: Readonly<Record<string, string>>,
  nameGenerator: NameGeneratorSchema,
  preserveNames: boolean,
): HoleSchema[] => {
  const usedNames = accessors.assembly(assembly).hole.names()
  return holesToClone.map((sourceHole): HoleSchema => {
    const name = preserveNames ? sourceHole.name : nameGenerator.getByBaseNameAndForbid(sourceHole.name, usedNames)
    return { ...sourceHole, id: idMappings[sourceHole.id], componentId: idMappings[sourceHole.componentId], name }
  })
}

const cloneStitchLines = (
  assembly: AssemblySchema,
  stitchLinesToClone: StitchLineSchema[],
  componentIdsToClone: ReadonlySet<string>,
  idMappings: Readonly<Record<string, string>>,
  nameGenerator: NameGeneratorSchema,
  preserveNames: boolean,
): StitchLineSchema[] => {
  const usedNames = accessors.assembly(assembly).stitchLine.names()
  return stitchLinesToClone.map((sourceStitchLine): StitchLineSchema => {
    const name = preserveNames
      ? sourceStitchLine.name
      : nameGenerator.getByBaseNameAndForbid(sourceStitchLine.name, usedNames)
    const id = idMappings[sourceStitchLine.id]
    const targetId = idMappings[sourceStitchLine.targetId]
    const exitComponentId =
      isDefined(sourceStitchLine.exitComponentId) && componentIdsToClone.has(sourceStitchLine.exitComponentId)
        ? idMappings[sourceStitchLine.exitComponentId]
        : undefined
    if (narrowers.is.componentBoundsStitchLine(sourceStitchLine)) {
      const entryComponentId =
        isDefined(sourceStitchLine.entryComponentId) && componentIdsToClone.has(sourceStitchLine.entryComponentId)
          ? idMappings[sourceStitchLine.entryComponentId]
          : undefined
      return { ...sourceStitchLine, id, name, targetId, entryComponentId, exitComponentId }
    }
    return { ...sourceStitchLine, id, name, targetId, exitComponentId }
  })
}
