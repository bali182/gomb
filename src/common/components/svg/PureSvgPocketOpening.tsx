import { memo, useMemo } from 'react'
import type { RectSchema } from '../../schemas/geometry'
import { SelectionShadow, type SelectionShadowPath } from './SelectionShadow'

type PureSvgPocketOpeningProps = {
  path: string
  boundingRect: RectSchema
  strokeColor: string
  strokeWidth: number | undefined
}

export const PureSvgPocketOpening = memo(function PureSvgPocketOpening({
  path,
  boundingRect,
  strokeColor,
  strokeWidth,
}: PureSvgPocketOpeningProps) {
  const shadowPaths = useMemo<readonly SelectionShadowPath[]>(
    () => [{ path, strokeWidth: strokeWidth ?? 1 }],
    [path, strokeWidth],
  )

  return (
    <>
      <SelectionShadow color={strokeColor} paths={shadowPaths} boundingRect={boundingRect} maskInside={false} />
      <path d={path} fill="none" stroke={strokeColor} strokeWidth={strokeWidth} pointerEvents="none" />
    </>
  )
})
