import type { AssemblyAccessorSchema } from '../schemas/accessors'
import type { BindingSchema } from '../schemas/bindings'
import type { ComponentSchema } from '../schemas/components'
import type { HoleSchema } from '../schemas/hole'
import type { PocketItemSchema } from '../schemas/pocketItem'
import type { PocketOpeningSchema } from '../schemas/pocketOpening'
import type { SelectionIdSchema } from '../schemas/selectionId'
import type { StitchLineSchema } from '../schemas/stitching'
import { isDefined } from './isDefined'
import { narrowers } from './narrowers'
import { selection } from './selection/selection'

const getDrawAreaSelector = (selectionId: SelectionIdSchema): string =>
  `[data-tree-draw-area-selection-id="${CSS.escape(selectionId)}"]`

const getTreeNodeSelector = (selectionId: SelectionIdSchema): string =>
  `[data-tree-selection-id="${CSS.escape(selectionId)}"]`

export const floatingEditorAnchors = {
  binding(model: BindingSchema, _accessor: AssemblyAccessorSchema): Element | undefined {
    return document.querySelector(getTreeNodeSelector(selection.create.binding(model))) ?? undefined
  },

  component(model: ComponentSchema, accessor: AssemblyAccessorSchema): Element | undefined {
    const component = narrowers.is.rootPanelFace(model)
      ? narrowers.assert.rootPanel(accessor.component.parent(model.id))
      : model
    return document.querySelector(getDrawAreaSelector(selection.create.component(component))) ?? undefined
  },

  stitchLine(model: StitchLineSchema, accessor: AssemblyAccessorSchema): Element | undefined {
    const element = document.querySelector(getDrawAreaSelector(selection.create.stitchLine(model)))
    if (isDefined(element)) {
      return element
    }

    switch (model.targetType) {
      case 'component':
        return floatingEditorAnchors.component(accessor.component.byId(model.targetId), accessor)
      case 'hole':
        return floatingEditorAnchors.hole(accessor.hole.byId(model.targetId), accessor)
    }
  },

  hole(model: HoleSchema, accessor: AssemblyAccessorSchema): Element | undefined {
    const element = document.querySelector(getDrawAreaSelector(selection.create.hole(model.id)))
    if (isDefined(element)) {
      return element
    }

    const component = accessor.component.byId(model.componentId)
    return floatingEditorAnchors.component(component, accessor)
  },

  pocketItem(model: PocketItemSchema, _accessor: AssemblyAccessorSchema): Element | undefined {
    return document.querySelector(getTreeNodeSelector(selection.create.pocketItem(model.id))) ?? undefined
  },

  pocketOpening(model: PocketOpeningSchema, _accessor: AssemblyAccessorSchema): Element | undefined {
    return document.querySelector(getTreeNodeSelector(selection.create.pocketOpening(model))) ?? undefined
  },
}
