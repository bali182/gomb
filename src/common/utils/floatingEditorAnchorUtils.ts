import type { BindingSchema } from '../schemas/bindings'
import type { HasTargetSchema } from '../schemas/common'
import type { ComponentSchema } from '../schemas/components'
import type { HoleSchema } from '../schemas/hole'
import type { PocketOpeningSchema } from '../schemas/pocketOpening'
import type { ComponentSelectionIdSchema, HoleSelectionIdSchema, SelectionIdSchema } from '../schemas/selectionId'
import type { StitchLineSchema } from '../schemas/stitching'
import type { AssemblySchema } from '../schemas/subProject'
import { accessors } from './accessors'
import { isDefined } from './isDefined'
import { narrowers } from './narrowers'
import { selection } from './selection/selection'

export type FloatingEditorAnchor = {
  contextElement: Element
  getElement?: () => Element | undefined
}

const getDrawAreaSelector = (selectionId: SelectionIdSchema): string =>
  `[data-tree-draw-area-selection-id="${CSS.escape(selectionId)}"]`

const getTreeNodeSelector = (selectionId: SelectionIdSchema): string =>
  `[data-tree-selection-id="${CSS.escape(selectionId)}"]`

const getComponentSvgElement = (selectionId: ComponentSelectionIdSchema): SVGGraphicsElement | undefined => {
  return document.querySelector<SVGGraphicsElement>(getDrawAreaSelector(selectionId)) ?? undefined
}

const getHoleHighlightElement = (selectionId: HoleSelectionIdSchema): SVGPathElement | undefined => {
  return document.querySelector<SVGPathElement>(getDrawAreaSelector(selectionId)) ?? undefined
}

const getComponentAnchor = (model: ComponentSchema, assembly: AssemblySchema): FloatingEditorAnchor | undefined => {
  const accessor = accessors.assembly(assembly)
  const component = narrowers.is.rootPanelFace(model)
    ? narrowers.assert.rootPanel(accessor.component.parent(model.id))
    : model
  const componentElement = getComponentSvgElement(selection.create.component(component))
  return isDefined(componentElement) ? getElementAnchor(componentElement) : undefined
}

const getStitchLineAnchor = (model: StitchLineSchema, assembly: AssemblySchema): FloatingEditorAnchor | undefined => {
  const element = document.querySelector<SVGRectElement>(getDrawAreaSelector(selection.create.stitchLine(model)))
  return isDefined(element) ? getElementAnchor(element) : getTargetAnchor(model, assembly)
}

const getHoleAnchor = (model: HoleSchema, assembly: AssemblySchema): FloatingEditorAnchor | undefined => {
  const component = accessors.assembly(assembly).component.byId(model.componentId)

  const componentAnchor = getComponentAnchor(component, assembly)

  if (!isDefined(componentAnchor)) {
    return undefined
  }

  return {
    contextElement: componentAnchor.contextElement,
    getElement: () => getHoleHighlightElement(selection.create.hole(model.id)),
  }
}

const getPocketItemAnchor = (itemId: string): FloatingEditorAnchor | undefined => {
  const element = document.querySelector<HTMLElement>(getTreeNodeSelector(selection.create.pocketItem(itemId)))
  return isDefined(element) ? getElementAnchor(element) : undefined
}

const getPocketOpeningAnchor = (model: PocketOpeningSchema): FloatingEditorAnchor | undefined => {
  const element = document.querySelector<HTMLElement>(getTreeNodeSelector(selection.create.pocketOpening(model)))

  return isDefined(element) ? getElementAnchor(element) : undefined
}

const getBindingAnchor = (model: BindingSchema): FloatingEditorAnchor | undefined => {
  const element = document.querySelector<HTMLElement>(getTreeNodeSelector(selection.create.binding(model)))
  return isDefined(element) ? getElementAnchor(element) : undefined
}

const getTargetAnchor = (target: HasTargetSchema, assembly: AssemblySchema): FloatingEditorAnchor | undefined => {
  const accessor = accessors.assembly(assembly)

  switch (target.targetType) {
    case 'component': {
      return getComponentAnchor(accessor.component.byId(target.targetId), assembly)
    }
    case 'hole': {
      return getHoleAnchor(accessor.hole.byId(target.targetId), assembly)
    }
  }
}

const getElementAnchor = (element: Element): FloatingEditorAnchor => {
  return { contextElement: element }
}

export const floatingEditorAnchors = {
  binding: getBindingAnchor,
  component: getComponentAnchor,
  stitchLine: getStitchLineAnchor,
  hole: getHoleAnchor,
  pocketItem: getPocketItemAnchor,
  pocketOpening: getPocketOpeningAnchor,
}
