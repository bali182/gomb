import { AddComponentParamsSchema, BaseAssemblyOperationParamsSchema } from '../../schemas/operations'
import { AssemblySchema } from '../../schemas/subProject'
import { accessors } from '../../utils/accessors'
import { getAssemblyIds } from '../../utils/idCollectorUtils'
import { isDefined } from '../../utils/isDefined'
import { narrowers } from '../../utils/narrowers'
import { canAddChild } from './utils/componentRules'
import { getInsertionIndex } from './utils/getInsertionIndex'

export const addComponent = (
  { assembly, project, settings, readonlyFactory }: BaseAssemblyOperationParamsSchema,
  { parentId, position, type, color }: AddComponentParamsSchema,
): AssemblySchema => {
  const parent = accessors.assembly(assembly).optional.component.byId(parentId)

  if (!isDefined(parent)) {
    throw new Error('Missing parent')
  }
  if (
    narrowers.is.rootPanel(parent) ||
    ((type === 'guide' || narrowers.is.guide(parent)) && !canAddChild(parent, type, assembly))
  ) {
    return assembly
  }

  const insertionIndex = getInsertionIndex(position, parent.children.length)
  if (!Number.isInteger(insertionIndex) || insertionIndex < 0 || insertionIndex > parent.children.length) {
    return assembly
  }
  const component = readonlyFactory.createComponent({
    type,
    color: color ?? (settings.edit.addBaseColor ? project.colorSettings.leatherColor : undefined),
    stitchingSettings: project.stitchingSettings,
    openingId: assembly.defaultPocketOpening,
    forbiddenIds: getAssemblyIds(assembly),
    forbiddenNames: accessors.assembly(assembly).component.names(),
  })
  return {
    ...assembly,
    components: {
      ...assembly.components,
      [parent.id]: {
        ...parent,
        children: [...parent.children.slice(0, insertionIndex), component.id, ...parent.children.slice(insertionIndex)],
      },
      [component.id]: component,
    },
  }
}
