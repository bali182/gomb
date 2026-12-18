import type { BindingSchema } from '../schemas/bindings'
import type { HasTargetSchema } from '../schemas/common'
import type { ComponentSchema } from '../schemas/components'
import type { HoleSchema } from '../schemas/hole'
import type { PocketOpeningSchema } from '../schemas/pocketOpening'
import type {
  ComponentSelectionIdSchema,
  HoleSelectionIdSchema,
  SelectionIdSchema,
  StitchLineSelectionIdSchema,
} from '../schemas/selectionId'
import type { StitchLineSchema } from '../schemas/stitching'
import type { AssemblySchema } from '../schemas/subProject'
import { accessors } from './accessors'
import { isDefined } from './isDefined'
import { narrowers } from './narrowers'
import { selection } from './selection/selection'

export type FloatingEditorAnchor = {
  contextElement: Element
  getBoundingClientRect: () => DOMRect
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

const getStitchLineRouteElements = (selectionId: StitchLineSelectionIdSchema): SVGGElement[] => {
  return Array.from(document.querySelectorAll<SVGGElement>(getDrawAreaSelector(selectionId)))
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
  const targetAnchor = getTargetAnchor(model, assembly)

  if (!isDefined(targetAnchor)) {
    return undefined
  }

  return getFallbackAnchor(targetAnchor, () => {
    return getBoundingClientRect([
      targetAnchor.getBoundingClientRect(),
      ...getStitchLineRouteElements(selection.create.stitchLine(model)).map((e) => e.getBoundingClientRect()),
    ])
  })
}

const getHoleAnchor = (model: HoleSchema, assembly: AssemblySchema): FloatingEditorAnchor | undefined => {
  const component = accessors.assembly(assembly).component.byId(model.componentId)

  const componentAnchor = getComponentAnchor(component, assembly)

  if (!isDefined(componentAnchor)) {
    return undefined
  }

  return getFallbackAnchor(componentAnchor, () =>
    getHoleHighlightElement(selection.create.hole(model.id))?.getBoundingClientRect(),
  )
}

const getPocketItemOccurrenceAnchor = (itemId: string, pocketId: string): FloatingEditorAnchor | undefined => {
  const element = document.querySelector<SVGPathElement>(
    getDrawAreaSelector(selection.create.pocketItemReference(pocketId, itemId)),
  )
  return isDefined(element) ? getElementAnchor(element) : undefined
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
  return {
    contextElement: element,
    getBoundingClientRect: () => element.getBoundingClientRect(),
  }
}

const getFallbackAnchor = (
  fallbackAnchor: FloatingEditorAnchor,
  getPrimaryBoundingClientRect: () => DOMRect | undefined,
): FloatingEditorAnchor => {
  return {
    contextElement: fallbackAnchor.contextElement,
    getBoundingClientRect: () => getPrimaryBoundingClientRect() ?? fallbackAnchor.getBoundingClientRect(),
  }
}

const getBoundingClientRect = (rects: DOMRect[]): DOMRect | undefined => {
  return rects.reduce<DOMRect | undefined>((bounds, rect) => {
    if (!isDefined(bounds)) {
      return DOMRect.fromRect(rect)
    }

    const left = Math.min(bounds.left, rect.left)
    const top = Math.min(bounds.top, rect.top)
    const right = Math.max(bounds.right, rect.right)
    const bottom = Math.max(bounds.bottom, rect.bottom)

    bounds.x = left
    bounds.y = top
    bounds.width = right - left
    bounds.height = bottom - top
    return bounds
  }, undefined)
}

export const floatingEditorAnchors = {
  binding: getBindingAnchor,
  component: getComponentAnchor,
  stitchLine: getStitchLineAnchor,
  hole: getHoleAnchor,
  pocketItem: getPocketItemAnchor,
  pocketItemOccurrence: getPocketItemOccurrenceAnchor,
  pocketOpening: getPocketOpeningAnchor,
}
