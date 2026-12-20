import { type FC } from 'react'
import { useDrawAreaContext } from '../contexts/DrawAreaContext'
import { useAssembly } from '../hooks/useAssembly'
import { floatingEditorAnchors } from '../utils/floatingEditorAnchor'
import { isDefined } from '../utils/isDefined'
import { selection as selectionIds } from '../utils/selection/selection'
import { EditableModelsProvider } from './EditableModelsProvider'
import { BindingFloatingEditor } from './binding-editors/BindingFloatingEditor'
import { ComponentFloatingEditor } from './component-editors/ComponentFloatingEditor'
import { HoleFloatingEditor } from './hole-editors/HoleFloatingEditor'
import { PocketItemFloatingEditor } from './pocket-item-editors/PocketItemFloatingEditor'
import { PocketOpeningFloatingEditor } from './pocket-opening-editors/PocketOpeningFloatingEditor'
import { StitchLineFloatingEditor } from './stitch-line-editors/StitchLineFloatingEditor'

export const FloatingEditors: FC = () => {
  const { selection } = useDrawAreaContext()
  const { accessor } = useAssembly()
  const { selected } = selection

  if (!isDefined(selected)) {
    return null
  }

  if (selectionIds.is.component(selected)) {
    const component = selectionIds.resolve.component(accessor, selected)
    if (!isDefined(component)) {
      return null
    }
    const anchorElement = floatingEditorAnchors.component(component, accessor)

    return isDefined(anchorElement) ? (
      <EditableModelsProvider key={component.id} model={component}>
        <ComponentFloatingEditor anchorElement={anchorElement} onClose={selection.clearSelection} />
      </EditableModelsProvider>
    ) : null
  }

  if (selectionIds.is.pocketItemReference(selected)) {
    const reference = selectionIds.resolve.pocketItemReference(accessor, selected)
    if (!isDefined(reference)) {
      return null
    }
    const [pocket] = reference
    const anchorElement = floatingEditorAnchors.component(pocket, accessor)

    return isDefined(anchorElement) ? (
      <EditableModelsProvider key={pocket.id} model={pocket}>
        <ComponentFloatingEditor anchorElement={anchorElement} onClose={selection.clearSelection} />
      </EditableModelsProvider>
    ) : null
  }

  if (selectionIds.is.stitchLine(selected)) {
    const stitchLine = selectionIds.resolve.stitchLine(accessor, selected)
    if (!isDefined(stitchLine)) {
      return null
    }
    const anchorElement = floatingEditorAnchors.stitchLine(stitchLine, accessor)

    return isDefined(anchorElement) ? (
      <EditableModelsProvider key={stitchLine.id} model={stitchLine}>
        <StitchLineFloatingEditor anchorElement={anchorElement} onClose={selection.clearSelection} />
      </EditableModelsProvider>
    ) : null
  }

  if (selectionIds.is.hole(selected)) {
    const hole = selectionIds.resolve.hole(accessor, selected)
    if (!isDefined(hole)) {
      return null
    }
    const anchorElement = floatingEditorAnchors.hole(hole, accessor)

    return isDefined(anchorElement) ? (
      <EditableModelsProvider key={hole.id} model={hole}>
        <HoleFloatingEditor anchorElement={anchorElement} onClose={selection.clearSelection} />
      </EditableModelsProvider>
    ) : null
  }

  if (selectionIds.is.pocketItem(selected)) {
    const pocketItem = selectionIds.resolve.pocketItem(accessor, selected)
    if (!isDefined(pocketItem)) {
      return null
    }
    const anchorElement = floatingEditorAnchors.pocketItem(pocketItem, accessor)

    return isDefined(anchorElement) ? (
      <EditableModelsProvider key={pocketItem.id} model={pocketItem}>
        <PocketItemFloatingEditor anchorElement={anchorElement} onClose={selection.clearSelection} />
      </EditableModelsProvider>
    ) : null
  }

  if (selectionIds.is.pocketOpening(selected)) {
    const pocketOpening = selectionIds.resolve.pocketOpening(accessor, selected)
    if (!isDefined(pocketOpening)) {
      return null
    }
    const anchorElement = floatingEditorAnchors.pocketOpening(pocketOpening, accessor)

    return isDefined(anchorElement) ? (
      <EditableModelsProvider key={pocketOpening.id} model={pocketOpening}>
        <PocketOpeningFloatingEditor anchorElement={anchorElement} onClose={selection.clearSelection} />
      </EditableModelsProvider>
    ) : null
  }

  if (selectionIds.is.binding(selected)) {
    const binding = selectionIds.resolve.binding(accessor, selected)
    if (!isDefined(binding)) {
      return null
    }
    const anchorElement = floatingEditorAnchors.binding(binding, accessor)
    return isDefined(anchorElement) ? (
      <BindingFloatingEditor binding={binding} anchorElement={anchorElement} onClose={selection.clearSelection} />
    ) : null
  }

  return null
}
