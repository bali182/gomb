import { useCallback, useMemo, type FC, type MouseEvent } from 'react'
import { useDrawAreaContext } from '../../contexts/DrawAreaContext'
import { useSvgFace } from '../../contexts/SvgFaceContext'
import { useAssembly } from '../../hooks/useAssembly'
import { useComputedAssembly } from '../../hooks/useComputedAssembly'
import { useGlobalSettings } from '../../hooks/useGlobalSettings'
import { usePath } from '../../hooks/usePath'
import type { PocketClusterSchema } from '../../schemas/components'
import type { DrawAreaComponentBackgroundStyleParams, DrawAreaComponentStyleParams } from '../../schemas/drawArea'
import { selection as selectionIds } from '../../utils/selection/selection'
import { Pocket } from './Pocket'
import { PureSvgClosedPath } from './PureSvgClosedPath'
import { SelectionPortal } from './SelectionPortal'
import { SizeLabel } from './SizeLabel'

const POCKET_CLUSTER_HIT_AREA_THICKNESS = 2

type PocketClusterProps = {
  componentId: string
  nestingLevel: number
}

export const PocketCluster: FC<PocketClusterProps> = ({ componentId, nestingLevel }) => {
  const { componentStyles, selectionStyles, isInteractive, selection } = useDrawAreaContext()
  const { hover, clearHover, select } = selection
  const { settings } = useGlobalSettings()

  const { accessor } = useAssembly()
  const { computedAccessor } = useComputedAssembly()
  const computed = computedAccessor.component.pocketCluster(componentId)
  const { direction } = useSvgFace()
  const pocketIds = direction === 'reverse' ? [...computed.children].reverse() : computed.children
  const path = usePath(computed.path)

  const cluster = useMemo<PocketClusterSchema>(
    () => accessor.component.pocketCluster(componentId),
    [accessor.component, componentId],
  )

  const selectionId = selectionIds.create.pocketCluster(cluster.id)
  const active = selection.selected === selectionId || selection.hovered === selectionId
  const isEmpty = computed.children.length === 0

  const onPointerEnter = useCallback((): void => {
    hover(selectionId)
  }, [selectionId, hover])

  const onPointerLeave = useCallback((): void => {
    clearHover()
  }, [clearHover])

  const backgroundStyleParams: DrawAreaComponentBackgroundStyleParams = { component: cluster, nestingLevel }
  const style: DrawAreaComponentStyleParams = { component: cluster }

  const onClick = useCallback(
    (event: MouseEvent<SVGPathElement>): void => {
      event.stopPropagation()
      select(selectionId)
    },
    [selectionId, select],
  )

  return (
    <>
      <g data-tree-draw-area-selection-id={selectionId}>
        {(isEmpty ? isInteractive : active) && (
          <>
            <PureSvgClosedPath
              mode={active ? 'hit-area' : 'normal'}
              selectionId={selectionId}
              path={path}
              boundingRect={computed.boundingRect}
              fillColor={isEmpty ? 'none' : componentStyles.getBackgroundColor(backgroundStyleParams)}
              strokeColor={componentStyles.getBorderColor(style)}
              strokeWidth={componentStyles.getBorderThickness(style)}
              strokeDasharray={componentStyles.getBorderDasharray(style)}
              selectionColor={selectionStyles.getSelectionColor()}
              disablePointerEvents={!isInteractive}
              hitAreaStrokeWidth={isEmpty ? POCKET_CLUSTER_HIT_AREA_THICKNESS : undefined}
              onClick={isInteractive ? onClick : undefined}
              onPointerEnter={isInteractive ? onPointerEnter : undefined}
              onPointerLeave={isInteractive ? onPointerLeave : undefined}
            />
            {active && (
              <SelectionPortal>
                <PureSvgClosedPath
                  mode="selected"
                  selectionId={selectionId}
                  path={path}
                  boundingRect={computed.boundingRect}
                  fillColor={isEmpty ? 'none' : componentStyles.getBackgroundColor(backgroundStyleParams)}
                  strokeColor={componentStyles.getBorderColor(style)}
                  strokeWidth={componentStyles.getBorderThickness(style)}
                  strokeDasharray={componentStyles.getBorderDasharray(style)}
                  selectionColor={selectionStyles.getSelectionColor()}
                />
              </SelectionPortal>
            )}
          </>
        )}
        {pocketIds.map((pocketId) => (
          <Pocket key={pocketId} componentId={pocketId} nestingLevel={nestingLevel} />
        ))}
      </g>
      {settings.view.componentDimensionsVisible && active && (
        <SizeLabel reference="bottom-right" boundingRect={computed.boundingRect} />
      )}
    </>
  )
}
