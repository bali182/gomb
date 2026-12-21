import { useCallback, useMemo, type FC, type MouseEvent } from 'react'
import { useDrawAreaContext } from '../../contexts/DrawAreaContext'
import { useAssembly } from '../../hooks/useAssembly'
import { useComputedAssembly } from '../../hooks/useComputedAssembly'
import { useGlobalSettings } from '../../hooks/useGlobalSettings'
import { usePath } from '../../hooks/usePath'
import type { RootPanelSchema } from '../../schemas/components'
import type { DrawAreaComponentBackgroundStyleParams, DrawAreaComponentStyleParams } from '../../schemas/drawArea'
import { selection as selectionIds } from '../../utils/selection/selection'
import { PureSvgClosedPath } from './PureSvgClosedPath'
import { RootPanelFace } from './RootPanelFace'
import { SelectionPortal } from './SelectionPortal'
import { SizeLabel } from './SizeLabel'

type RootPanelProps = {
  componentId: string
  nestingLevel: number
  faceIdAboveRoot: string
}
export const RootPanel: FC<RootPanelProps> = ({ componentId, nestingLevel, faceIdAboveRoot }) => {
  const { componentStyles, selectionStyles, isInteractive, selection } = useDrawAreaContext()
  const { hover, clearHover, select } = selection
  const { settings } = useGlobalSettings()
  const { accessor } = useAssembly()
  const { computedAccessor } = useComputedAssembly()
  const visibleFace = accessor.component.rootPanelFace(faceIdAboveRoot)

  const rootPanel = useMemo<RootPanelSchema>(
    () => accessor.component.rootPanel(componentId),
    [accessor.component, componentId],
  )

  const inactiveFaceId = faceIdAboveRoot === rootPanel.frontFaceId ? rootPanel.backFaceId : rootPanel.frontFaceId
  const computedFace = computedAccessor.component.rootPanelFace(faceIdAboveRoot)
  const path = usePath(computedFace.path)
  const rootSelectionId = selectionIds.create.rootPanel(rootPanel.id)
  const faceSelectionId = selectionIds.create.rootPanelFace(visibleFace.id)
  const isRootActive = selection.selected === rootSelectionId || selection.hovered === rootSelectionId
  const isActive = isRootActive || selection.selected === faceSelectionId || selection.hovered === faceSelectionId
  const backgroundStyleParams: DrawAreaComponentBackgroundStyleParams = {
    component: rootPanel,
    nestingLevel,
    faceIdAboveRoot,
  }
  const outlineStyleParams: DrawAreaComponentStyleParams = {
    component: isRootActive ? rootPanel : visibleFace,
  }

  const handlePointerEnter = useCallback((): void => {
    hover(faceSelectionId)
  }, [faceSelectionId, hover])

  const handlePointerLeave = useCallback((): void => {
    clearHover()
  }, [clearHover])

  const handleClick = useCallback(
    (event: MouseEvent<SVGPathElement>): void => {
      event.stopPropagation()
      select(faceSelectionId)
    },
    [faceSelectionId, select],
  )

  return (
    <>
      <RootPanelFace
        key={inactiveFaceId}
        componentId={inactiveFaceId}
        nestingLevel={nestingLevel}
        direction="reverse"
      />
      <PureSvgClosedPath
        mode={isActive ? 'hit-area' : 'normal'}
        selectionId={rootSelectionId}
        path={path}
        boundingRect={computedFace.boundingRect}
        fillColor={componentStyles.getBackgroundColor(backgroundStyleParams)}
        strokeColor={componentStyles.getBorderColor(outlineStyleParams)}
        strokeWidth={componentStyles.getBorderThickness(outlineStyleParams)}
        selectionColor={selectionStyles.getSelectionColor()}
        disablePointerEvents={!isInteractive}
        onPointerEnter={isInteractive ? handlePointerEnter : undefined}
        onPointerLeave={isInteractive ? handlePointerLeave : undefined}
        onClick={isInteractive ? handleClick : undefined}
      />
      {isActive && (
        <SelectionPortal>
          <PureSvgClosedPath
            mode="selected"
            selectionId={rootSelectionId}
            path={path}
            boundingRect={computedFace.boundingRect}
            fillColor={componentStyles.getBackgroundColor(backgroundStyleParams)}
            strokeColor={componentStyles.getBorderColor(outlineStyleParams)}
            strokeWidth={componentStyles.getBorderThickness(outlineStyleParams)}
            selectionColor={selectionStyles.getSelectionColor()}
          />
        </SelectionPortal>
      )}
      {settings.view.componentDimensionsVisible && isActive && (
        <SizeLabel reference="bottom-right" boundingRect={computedFace.boundingRect} />
      )}
      <RootPanelFace key={faceIdAboveRoot} componentId={faceIdAboveRoot} nestingLevel={nestingLevel} />
    </>
  )
}
