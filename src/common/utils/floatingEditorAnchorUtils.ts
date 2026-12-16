import type { BindingSchema } from '../schemas/bindings'
import type { HasTargetSchema } from '../schemas/common'
import type { ComponentSchema } from '../schemas/components'
import type { HoleSchema } from '../schemas/hole'
import type { PocketOpeningSchema } from '../schemas/pocketOpening'
import type { StitchLineSchema } from '../schemas/stitching'
import type { AssemblySchema } from '../schemas/subProject'
import { accessors } from './accessors'
import { isDefined } from './isDefined'
import { narrowers } from './narrowers'

export type FloatingEditorAnchor = {
  contextElement: Element
  getBoundingClientRect: () => DOMRect
}

const getComponentSvgElement = (componentId: string): SVGGraphicsElement | undefined => {
  return document.querySelector<SVGGraphicsElement>(`[data-component-id="${CSS.escape(componentId)}"]`) ?? undefined
}

const getHoleHighlightElement = (holeId: string): SVGPathElement | undefined => {
  return document.querySelector<SVGPathElement>(`[data-hole-id="${CSS.escape(holeId)}"]`) ?? undefined
}

const getStitchLineRouteElements = (stitchLineId: string): SVGGElement[] => {
  return Array.from(document.querySelectorAll<SVGGElement>(`[data-stitch-line-id="${CSS.escape(stitchLineId)}"]`))
}

const getComponentAnchor = (model: ComponentSchema, assembly: AssemblySchema): FloatingEditorAnchor | undefined => {
  const accessor = accessors.assembly(assembly)
  const component = narrowers.is.rootPanelFace(model)
    ? narrowers.assert.rootPanel(accessor.component.parent(model.id))
    : model
  const componentElement = getComponentSvgElement(component.id)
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
      ...getStitchLineRouteElements(model.id).map((e) => e.getBoundingClientRect()),
    ])
  })
}

const getHoleAnchor = (model: HoleSchema, assembly: AssemblySchema): FloatingEditorAnchor | undefined => {
  const component = accessors.assembly(assembly).component.byId(model.componentId)

  const componentAnchor = getComponentAnchor(component, assembly)

  if (!isDefined(componentAnchor)) {
    return undefined
  }

  return getFallbackAnchor(componentAnchor, () => getHoleHighlightElement(model.id)?.getBoundingClientRect())
}

const getPocketItemOccurrenceAnchor = (itemId: string, pocketId: string): FloatingEditorAnchor | undefined => {
  const itemSelector = `[data-pocket-item-occurrence-id="${CSS.escape(itemId)}"]`
  const pocketSelector = `[data-pocket-item-owner-id="${CSS.escape(pocketId)}"]`
  const element = document.querySelector<SVGPathElement>(itemSelector + pocketSelector)
  return isDefined(element) ? getElementAnchor(element) : undefined
}

const getPocketItemAnchor = (itemId: string): FloatingEditorAnchor | undefined => {
  const element = document.querySelector<HTMLElement>(`[data-pocket-item-id="${CSS.escape(itemId)}"]`)
  return isDefined(element) ? getElementAnchor(element) : undefined
}

const getPocketOpeningAnchor = (model: PocketOpeningSchema): FloatingEditorAnchor | undefined => {
  const element = document.querySelector<HTMLElement>(`[data-pocket-opening-id="${CSS.escape(model.id)}"]`)

  return isDefined(element) ? getElementAnchor(element) : undefined
}

const getBindingAnchor = (model: BindingSchema): FloatingEditorAnchor | undefined => {
  const element = document.querySelector<HTMLElement>(`[data-binding-id="${CSS.escape(model.id)}"]`)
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
