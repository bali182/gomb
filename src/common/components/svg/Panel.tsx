import { useCallback, useMemo, type FC, type MouseEvent } from 'react'
import { selection as selectionIds } from '../../utils/selection/selection'
import { Guide } from './Guide'

import { useDrawAreaContext } from '../../contexts/DrawAreaContext'
import { useSvgFace } from '../../contexts/SvgFaceContext'
import { useAssembly } from '../../hooks/useAssembly'
import { useComputedAssembly } from '../../hooks/useComputedAssembly'
import { useGlobalSettings } from '../../hooks/useGlobalSettings'
import { usePath } from '../../hooks/usePath'
import type { PanelSchema } from '../../schemas/components'
import type { DrawAreaComponentBackgroundStyleParams, DrawAreaComponentStyleParams } from '../../schemas/drawArea'
import { HoleHighlights } from './HoleHighlights'
import { PocketCluster } from './PocketCluster'
import { PureSvgClosedPath } from './PureSvgClosedPath'
import { SelectionPortal } from './SelectionPortal'
import { SizeLabel } from './SizeLabel'
import { StitchLines } from './StitchLines'
import { SvgComponentLayers } from './SvgComponentLayers'

type PanelProps = {
  componentId: string
  nestingLevel: number
}

export const Panel: FC<PanelProps> = ({ componentId, nestingLevel }) => {
  const { componentStyles, selectionStyles, isInteractive, selection } = useDrawAreaContext()
  const { hover, clearHover, select } = selection
  const { settings } = useGlobalSettings()
  const { accessor } = useAssembly()
  const { computedAccessor } = useComputedAssembly()
  const computedPanel = computedAccessor.component.panel(componentId)
  const { direction } = useSvgFace()
  const children = computedAccessor.component.children(componentId)
  const orderedChildren = direction === 'reverse' ? [...children].reverse() : children
  const path = usePath(computedPanel.path)

  const panel = useMemo<PanelSchema>(() => accessor.component.panel(componentId), [accessor.component, componentId])

  const selectionId = selectionIds.create.panel(panel.id)
  const isActive = selection.selected === selectionId || selection.hovered === selectionId
  const backgroundStyleParams: DrawAreaComponentBackgroundStyleParams = {
    component: panel,
    nestingLevel,
  }
  const styleParams: DrawAreaComponentStyleParams = { component: panel }

  const handlePointerEnter = useCallback((): void => {
    hover(selectionId)
  }, [selectionId, hover])

  const handlePointerLeave = useCallback((): void => {
    clearHover()
  }, [clearHover])

  const handleClick = useCallback(
    (event: MouseEvent<SVGPathElement>): void => {
      event.stopPropagation()
      select(selectionId)
    },
    [selectionId, select],
  )

  return (
    <>
      <SvgComponentLayers
        content={
          <SvgComponentLayers
            before={<StitchLines componentId={panel.id} surface="back" />}
            after={<StitchLines componentId={panel.id} surface="front" />}
            content={
              <>
                <PureSvgClosedPath
                  mode={isActive ? 'hit-area' : 'normal'}
                  selectionId={selectionId}
                  path={path}
                  boundingRect={computedPanel.boundingRect}
                  fillColor={componentStyles.getBackgroundColor(backgroundStyleParams)}
                  strokeColor={componentStyles.getBorderColor(styleParams)}
                  strokeWidth={componentStyles.getBorderThickness(styleParams)}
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
                      selectionId={selectionId}
                      path={path}
                      boundingRect={computedPanel.boundingRect}
                      fillColor={componentStyles.getBackgroundColor(backgroundStyleParams)}
                      strokeColor={componentStyles.getBorderColor(styleParams)}
                      strokeWidth={componentStyles.getBorderThickness(styleParams)}
                      selectionColor={selectionStyles.getSelectionColor()}
                    />
                  </SelectionPortal>
                )}
                <HoleHighlights componentId={panel.id} />
              </>
            }
          />
        }
        after={orderedChildren.map((component) => {
          switch (component.type) {
            case 'computed-guide':
              return (
                <Guide
                  key={component.componentId}
                  componentId={component.componentId}
                  nestingLevel={nestingLevel + 1}
                />
              )
            case 'computed-panel':
              return (
                <Panel
                  componentId={component.componentId}
                  key={component.componentId}
                  nestingLevel={nestingLevel + 1}
                />
              )
            case 'computed-pocket-cluster':
              return (
                <PocketCluster
                  componentId={component.componentId}
                  key={component.componentId}
                  nestingLevel={nestingLevel + 1}
                />
              )
            case 'computed-root-panel':
              throw new Error(`Root panel cannot be rendered as a child: ${component.componentId}`)
          }
        })}
      />
      {settings.view.componentDimensionsVisible && isActive && (
        <SizeLabel reference="bottom-right" boundingRect={computedPanel.boundingRect} />
      )}
    </>
  )
}
