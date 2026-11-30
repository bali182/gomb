import type { ComponentSchema } from '../../../schemas/components'
import type { MoveComponentParamsSchema } from '../../../schemas/operations'
import type { StitchLineSchema } from '../../../schemas/stitching'
import type { AssemblySchema } from '../../../schemas/subProject'
import { accessors } from '../../../utils/accessors'
import { isDefined } from '../../../utils/isDefined'
import { narrowers } from '../../../utils/narrowers'

export const canAddChild = (
  parent: ComponentSchema,
  type: ComponentSchema['type'],
  assembly: AssemblySchema,
): boolean => {
  switch (parent.type) {
    case 'root-panel':
      return false
    case 't-pocket':
      return false
    case 'guide':
      return type === 'panel' || type === 'pocket-cluster'
    case 'pocket-cluster': {
      const accessor = accessors.assembly(assembly)
      const hasFrontPocket = parent.children.some((id) => {
        return isDefined(accessor.optional.component.frontPocket(id))
      })
      return (type === 't-pocket' && hasFrontPocket) || (type === 'front-pocket' && !hasFrontPocket)
    }
    default:
      return type === 'panel' || type === 'pocket-cluster' || type === 'guide'
  }
}

export const canDeleteComponent = (component: ComponentSchema, assembly: AssemblySchema): boolean => {
  if (narrowers.is.rootPanel(component) || narrowers.is.rootPanelFace(component)) {
    return false
  }
  if (narrowers.is.frontPocket(component)) {
    const parent = accessors.assembly(assembly).optional.component.parent(component.id)
    return (
      isDefined(parent) &&
      narrowers.is.pocketCluster(parent) &&
      parent.children.length === 1 &&
      parent.children[0] === component.id
    )
  }
  return true
}

export const canCloneComponent = (component: ComponentSchema): boolean =>
  !narrowers.is.rootPanel(component) && !narrowers.is.rootPanelFace(component) && !narrowers.is.frontPocket(component)

export const canAddHole = (component: ComponentSchema): boolean =>
  !narrowers.is.guide(component) && !narrowers.is.pocketCluster(component) && !narrowers.is.rootPanel(component)

const componentStitchLineTypes: Record<ComponentSchema['type'], readonly StitchLineSchema['type'][]> = {
  'root-panel': [],
  'root-panel-face': ['component-bounds-stitch-line'],
  panel: ['component-bounds-stitch-line'],
  guide: ['component-bounds-stitch-line'],
  'front-pocket': ['component-bounds-stitch-line'],
  't-pocket': ['t-pocket-stitch-line'],
  'pocket-cluster': ['component-bounds-stitch-line', 't-pocket-stitch-line'],
}

export const getComponentStitchLineTypes = (component: ComponentSchema): readonly StitchLineSchema['type'][] => {
  return componentStitchLineTypes[component.type]
}

export const canAddStitchLine = (
  component: ComponentSchema,
  assembly: AssemblySchema,
  type: StitchLineSchema['type'],
): boolean => {
  if (!getComponentStitchLineTypes(component).includes(type)) {
    return false
  }
  if (narrowers.is.pocketCluster(component)) {
    const accessor = accessors.assembly(assembly)
    return component.children.some((id) => {
      return isDefined(accessor.optional.component.frontPocket(id))
    })
  }
  return true
}

export const canMoveComponent = (assembly: AssemblySchema, params: MoveComponentParamsSchema): boolean => {
  const accessor = accessors.assembly(assembly)
  const component = accessor.optional.component.byId(params.id)
  const parent = accessor.optional.component.byId(params.targetParentId)
  if (
    !isDefined(component) ||
    !isDefined(parent) ||
    narrowers.is.rootPanel(parent) ||
    narrowers.is.rootPanel(component) ||
    narrowers.is.rootPanelFace(component) ||
    narrowers.is.frontPocket(component) ||
    component.id === parent.id
  ) {
    return false
  }
  if (!canAddChild(parent, component.type, assembly) || !isDefined(accessor.optional.component.parent(component.id))) {
    return false
  }
  if (accessor.component.descendantIds(component.id, true).includes(parent.id)) {
    return false
  }
  const children = parent.children.filter((id) => id !== component.id)
  if (isDefined(params.beforeComponentId) && !children.includes(params.beforeComponentId)) {
    return false
  }
  if (narrowers.is.pocketCluster(parent)) {
    const frontIndex = children.findIndex((id) => {
      return isDefined(accessor.optional.component.frontPocket(id))
    })
    if (!isDefined(params.beforeComponentId)) {
      return frontIndex === -1
    }
    return frontIndex === -1 || children.indexOf(params.beforeComponentId) <= frontIndex
  }
  return true
}
