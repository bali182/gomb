import { memo, useMemo, type MouseEvent, type PointerEvent } from 'react'
import type { RectSchema } from '../../schemas/geometry'
import type { SelectionIdSchema } from '../../schemas/selectionId'
import type { SvgDrawingModeSchema } from '../../schemas/svg'
import { isDefined } from '../../utils/isDefined'
import { SelectionShadow, type SelectionShadowPath } from './SelectionShadow'

type PureSvgClosedPathProps = {
  mode: SvgDrawingModeSchema
  selectionId: SelectionIdSchema
  path: string
  boundingRect: RectSchema
  fillColor: string | undefined
  strokeColor: string | undefined
  strokeWidth: number | undefined
  strokeDasharray?: string
  selectionColor: string
  disablePointerEvents?: boolean
  hitAreaStrokeWidth?: number
  onClick?: (event: MouseEvent<SVGPathElement>) => void
  onPointerEnter?: (event: PointerEvent<SVGPathElement>) => void
  onPointerLeave?: (event: PointerEvent<SVGPathElement>) => void
}

export const PureSvgClosedPath = memo(function PureSvgClosedPath({
  mode,
  selectionId,
  path,
  boundingRect,
  fillColor,
  strokeColor,
  strokeWidth,
  strokeDasharray,
  selectionColor,
  disablePointerEvents = false,
  hitAreaStrokeWidth,
  onClick,
  onPointerEnter,
  onPointerLeave,
}: PureSvgClosedPathProps) {
  const shadowPaths = useMemo<SelectionShadowPath[]>(
    () => [{ path, strokeWidth: strokeWidth ?? 1, strokeDasharray }],
    [path, strokeWidth, strokeDasharray],
  )
  const isSelected = mode === 'selected'
  const isHitArea = mode === 'hit-area'
  const hasCustomHitArea = isDefined(hitAreaStrokeWidth)
  const hasSeparateHitArea = mode === 'normal' && hasCustomHitArea
  const pathPointerEventsDisabled = disablePointerEvents || isSelected || hasSeparateHitArea
  const hitAreaPointerEvents = isHitArea && hasCustomHitArea ? 'all' : 'visiblePainted'
  const maskInside = isDefined(fillColor) && fillColor !== 'none' && fillColor !== 'transparent'

  return (
    <>
      {isSelected && (
        <SelectionShadow
          color={selectionColor}
          paths={shadowPaths}
          boundingRect={boundingRect}
          maskInside={maskInside}
        />
      )}
      <path
        d={path}
        data-tree-draw-area-selection-id={selectionId}
        fill={isSelected ? 'none' : fillColor}
        stroke={isHitArea ? 'transparent' : isSelected ? selectionColor : strokeColor}
        strokeWidth={isHitArea ? (hitAreaStrokeWidth ?? strokeWidth) : strokeWidth}
        strokeDasharray={isHitArea ? undefined : strokeDasharray}
        pointerEvents={pathPointerEventsDisabled ? 'none' : hitAreaPointerEvents}
        onClick={pathPointerEventsDisabled ? undefined : onClick}
        onPointerEnter={pathPointerEventsDisabled ? undefined : onPointerEnter}
        onPointerLeave={pathPointerEventsDisabled ? undefined : onPointerLeave}
      />
      {hasSeparateHitArea && (
        <path
          d={path}
          fill="transparent"
          stroke="transparent"
          strokeWidth={hitAreaStrokeWidth}
          pointerEvents={disablePointerEvents ? 'none' : 'all'}
          onClick={disablePointerEvents ? undefined : onClick}
          onPointerEnter={disablePointerEvents ? undefined : onPointerEnter}
          onPointerLeave={disablePointerEvents ? undefined : onPointerLeave}
        />
      )}
    </>
  )
})
