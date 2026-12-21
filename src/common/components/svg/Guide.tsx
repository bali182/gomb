import { useCallback, useMemo, type FC, type MouseEvent, type PointerEvent } from 'react'
import { useDrawAreaContext } from '../../contexts/DrawAreaContext'
import { useSvgFace } from '../../contexts/SvgFaceContext'
import { useAssembly } from '../../hooks/useAssembly'
import { useComputedAssembly } from '../../hooks/useComputedAssembly'
import { useGlobalSettings } from '../../hooks/useGlobalSettings'
import { usePath } from '../../hooks/usePath'
import type { GuideSchema } from '../../schemas/components'
import type { DrawAreaComponentStyleParams } from '../../schemas/drawArea'
import { selection as selectionIds } from '../../utils/selection/selection'
import { Panel } from './Panel'
import { PocketCluster } from './PocketCluster'
import { PureSvgClosedPath } from './PureSvgClosedPath'
import { SelectionPortal } from './SelectionPortal'
import { SizeLabel } from './SizeLabel'

const GUIDE_HIT_AREA_THICKNESS = 2

type GuideProps = { componentId: string; nestingLevel: number }

export const Guide: FC<GuideProps> = ({ componentId, nestingLevel }) => {
  const { isInteractive, selection, componentStyles, selectionStyles } = useDrawAreaContext()
  const { hover, clearHover, select } = selection
  const { settings } = useGlobalSettings()
  const { accessor } = useAssembly()
  const { computedAccessor } = useComputedAssembly()
  const computed = computedAccessor.component.guide(componentId)
  const { direction } = useSvgFace()
  const children = computedAccessor.component.children(componentId)
  const orderedChildren = direction === 'reverse' ? [...children].reverse() : children
  const path = usePath(computed.path)
  const isEmpty = children.length === 0 && accessor.stitchLine.byOwner(componentId).length === 0

  const guide = useMemo<GuideSchema>(() => accessor.component.guide(componentId), [accessor.component, componentId])

  const selectionId = selectionIds.create.guide(guide.id)
  const isActive = selection.selected === selectionId || selection.hovered === selectionId
  const isSelectable = isInteractive && isEmpty
  const style: DrawAreaComponentStyleParams = { component: guide }

  const handleClick = useCallback(
    (event: MouseEvent<SVGPathElement>): void => {
      event.stopPropagation()
      select(selectionId)
    },
    [selectionId, select],
  )

  const handlePointerEnter = useCallback(
    (_event: PointerEvent<SVGPathElement>): void => {
      hover(selectionId)
    },
    [selectionId, hover],
  )
  const handlePointerLeave = useCallback(
    (_event: PointerEvent<SVGPathElement>): void => {
      clearHover()
    },
    [clearHover],
  )
  return (
    <>
      <g data-tree-draw-area-selection-id={selectionId}>
        {orderedChildren.map((child) => {
          switch (child.type) {
            case 'computed-panel':
              return <Panel key={child.componentId} componentId={child.componentId} nestingLevel={nestingLevel} />
            case 'computed-pocket-cluster':
              return (
                <PocketCluster key={child.componentId} componentId={child.componentId} nestingLevel={nestingLevel} />
              )
            case 'computed-guide':
            case 'computed-root-panel':
            case 'computed-root-panel-face':
            case 'computed-front-pocket':
            case 'computed-t-pocket':
              throw new Error(`Unsupported Guide child: ${child.type}`)
          }
        })}
        {isInteractive && (isEmpty || isActive) && (
          <>
            <PureSvgClosedPath
              mode={isActive ? 'hit-area' : 'normal'}
              selectionId={selectionId}
              path={path}
              boundingRect={computed.boundingRect}
              fillColor="none"
              strokeColor={componentStyles.getBorderColor(style)}
              strokeWidth={componentStyles.getBorderThickness(style)}
              strokeDasharray={componentStyles.getBorderDasharray(style)}
              selectionColor={selectionStyles.getSelectionColor()}
              disablePointerEvents={!isSelectable}
              hitAreaStrokeWidth={isEmpty ? GUIDE_HIT_AREA_THICKNESS : undefined}
              onClick={isSelectable ? handleClick : undefined}
              onPointerEnter={isSelectable ? handlePointerEnter : undefined}
              onPointerLeave={isSelectable ? handlePointerLeave : undefined}
            />
            {isActive && (
              <SelectionPortal>
                <PureSvgClosedPath
                  mode="selected"
                  selectionId={selectionId}
                  path={path}
                  boundingRect={computed.boundingRect}
                  fillColor="none"
                  strokeColor={componentStyles.getBorderColor(style)}
                  strokeWidth={componentStyles.getBorderThickness(style)}
                  strokeDasharray={componentStyles.getBorderDasharray(style)}
                  selectionColor={selectionStyles.getSelectionColor()}
                />
              </SelectionPortal>
            )}
          </>
        )}
      </g>
      {isInteractive && isActive && settings.view.componentDimensionsVisible && (
        <SizeLabel reference="bottom-right" boundingRect={computed.boundingRect} />
      )}
    </>
  )
}
