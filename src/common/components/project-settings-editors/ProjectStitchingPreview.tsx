import { chakra } from '@chakra-ui/react'
import BigNumber from 'bignumber.js'

import { STROKE_THICKNESS } from '../../constants/drawing'
import { defaultStitchingSettings } from '../../defaultStates'
import { getStitchHoleLine } from '../../logic/stitching/getStitchHoleLine'
import type { ColorSettingsSchema } from '../../schemas/settings'
import type { StitchLineCommonConfigSchema } from '../../schemas/stitching'

type ProjectStitchingPreviewProps = {
  geometry: ProjectStitchingPreviewGeometry
  colorSettings: ColorSettingsSchema
  stitchingSettings: StitchLineCommonConfigSchema
}

type ProjectStitchingPreviewGeometry = {
  stitchLinePath: string
  stitchHolesPath: string
  stitchHoleDistanceArrow: string
  stitchMarginArrow: string
  stitchHoleLengthArrow: string
  stitchHoleDistanceX: number
  stitchHoleDistanceY: number
  stitchMarginX: number
  stitchHoleLengthX: number
  stitchHoleLengthY: number
}

export const ProjectStitchingPreview = ({
  geometry,
  colorSettings,
  stitchingSettings,
}: ProjectStitchingPreviewProps) => (
  <chakra.svg aria-hidden="true" alignSelf="start" display="block" gridArea="1 / 1" w="full" h="auto" viewBox={viewBox}>
    <path
      d={leatherPath}
      fill={colorSettings.leatherColor}
      stroke={colorSettings.strokeColor}
      strokeWidth={STROKE_THICKNESS}
    />
    <chakra.path
      d={geometry.stitchLinePath}
      fill="none"
      stroke={colorSettings.strokeColor}
      strokeDasharray="1 0.75"
      strokeWidth={stitchingSettings.stitchLineThickness}
    />
    <path
      d={geometry.stitchHolesPath}
      fill="none"
      stroke={colorSettings.stitchHoleColor}
      strokeLinecap="round"
      strokeWidth={stitchingSettings.stitchHoleThickness}
    />
    <chakra.g
      fill="none"
      stroke={colorSettings.strokeColor}
      strokeWidth={MEASUREMENT_STROKE_THICKNESS}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={geometry.stitchHoleDistanceArrow} />
      <path d={geometry.stitchMarginArrow} />
      <path d={geometry.stitchHoleLengthArrow} />
    </chakra.g>
  </chakra.svg>
)

const MAX_PREVIEW_STITCH_MARGIN = 10
const MAX_PREVIEW_STITCH_HOLE_DISTANCE = 8
const MAX_PREVIEW_STITCH_HOLE_LENGTH = 4
const MIN_PREVIEW_HOLE_COUNT = 4
const CORNER_RADIUS = 2
const STITCH_HOLE_ROTATION = 270
const MEASUREMENT_GAP = 0.6
const MEASUREMENT_STROKE_THICKNESS = STROKE_THICKNESS / 2

const minimumWidth = 2 * MAX_PREVIEW_STITCH_MARGIN + (MIN_PREVIEW_HOLE_COUNT - 1) * MAX_PREVIEW_STITCH_HOLE_DISTANCE
const defaultMargins = 2 * defaultStitchingSettings.stitchMargin
const defaultIntervalCount = Math.ceil((minimumWidth - defaultMargins) / defaultStitchingSettings.stitchHoleDistance)
const previewWidth = new BigNumber(defaultStitchingSettings.stitchHoleDistance)
  .times(defaultIntervalCount)
  .plus(defaultMargins)
  .toNumber()
const previewHeight = MAX_PREVIEW_STITCH_MARGIN + 2 * MAX_PREVIEW_STITCH_HOLE_LENGTH
const horizontalPadding = previewWidth / 8
const viewBoxWidth = previewWidth + 2 * horizontalPadding
const viewBox = `${-horizontalPadding} ${-STROKE_THICKNESS} ${viewBoxWidth} ${previewHeight + STROKE_THICKNESS}`
const leatherPath = `M 0 ${previewHeight} V ${CORNER_RADIUS} Q 0 0 ${CORNER_RADIUS} 0 H ${previewWidth - CORNER_RADIUS} Q ${previewWidth} 0 ${previewWidth} ${CORNER_RADIUS} V ${previewHeight}`

const getMeasurementArrow = (startX: number, startY: number, endX: number, endY: number): string => {
  const arrowLength = Math.hypot(endX - startX, endY - startY)
  const headLength = Math.min(MEASUREMENT_GAP, arrowLength / 3)
  const angle = Math.atan2(endY - startY, endX - startX)
  const headX = Math.cos(angle) * headLength
  const headY = Math.sin(angle) * headLength
  const wingX = -headY / 2
  const wingY = headX / 2

  return [
    `M ${startX} ${startY} L ${endX} ${endY}`,
    `M ${startX + headX + wingX} ${startY + headY + wingY} L ${startX} ${startY} L ${startX + headX - wingX} ${startY + headY - wingY}`,
    `M ${endX - headX + wingX} ${endY - headY + wingY} L ${endX} ${endY} L ${endX - headX - wingX} ${endY - headY - wingY}`,
  ].join(' ')
}

export const getProjectStitchingPreviewGeometry = (
  settings: StitchLineCommonConfigSchema,
): ProjectStitchingPreviewGeometry => {
  const stitchMargin = new BigNumber(Math.min(settings.stitchMargin, MAX_PREVIEW_STITCH_MARGIN))
  const stitchHoleDistance = new BigNumber(Math.min(settings.stitchHoleDistance, MAX_PREVIEW_STITCH_HOLE_DISTANCE))
  const stitchHoleLength = Math.min(settings.stitchHoleLength, MAX_PREVIEW_STITCH_HOLE_LENGTH)
  const stitchLineEnd = new BigNumber(previewWidth).minus(stitchMargin)
  const intervalCount = stitchLineEnd.minus(stitchMargin).dividedToIntegerBy(stitchHoleDistance).toNumber()
  const secondHoleCenter = stitchMargin.plus(stitchHoleDistance)
  const firstIntervalCenter = stitchMargin.plus(stitchHoleDistance.div(2))
  const middleInterval = new BigNumber(previewWidth / 2)
    .minus(firstIntervalCenter)
    .div(stitchHoleDistance)
    .integerValue(BigNumber.ROUND_HALF_DOWN)
  const stitchMarginX = firstIntervalCenter.plus(stitchHoleDistance.times(middleInterval))
  const lastHoleCenter = stitchMargin.plus(stitchHoleDistance.times(intervalCount))
  const stitchHoles = Array.from({ length: intervalCount + 1 }, (_, index) =>
    getStitchHoleLine(
      { x: stitchMargin.plus(stitchHoleDistance.times(index)), y: stitchMargin },
      STITCH_HOLE_ROTATION,
      stitchHoleLength,
    ),
  )
  const lastHole = stitchHoles[intervalCount]
  const stitchHoleLengthOffset = 2 * MEASUREMENT_GAP
  const stitchHoleDistanceGap = Math.min(MEASUREMENT_GAP, stitchHoleDistance.div(4).toNumber())
  const stitchHoleDistanceArrowY = stitchMargin.toNumber()
  const stitchHoleLengthArrowBottom = lastHole.start.y.toNumber()
  const marginArrowTop = STROKE_THICKNESS / 2 + MEASUREMENT_STROKE_THICKNESS
  const marginArrowBottomGap = Math.min(
    settings.stitchLineThickness / 2 + MEASUREMENT_STROKE_THICKNESS,
    stitchMargin.div(3).toNumber(),
  )
  const positionInViewBox = (x: BigNumber): number => x.plus(horizontalPadding).div(viewBoxWidth).times(100).toNumber()
  const cardOffset = (arrowBottom: number): number =>
    ((arrowBottom + MEASUREMENT_GAP + STROKE_THICKNESS) / viewBoxWidth) * 100

  return {
    stitchLinePath: `M ${secondHoleCenter} ${stitchMargin} H ${lastHoleCenter}`,
    stitchHolesPath: stitchHoles.map(({ start, end }) => `M ${start.x} ${start.y} L ${end.x} ${end.y}`).join(' '),
    stitchHoleDistanceArrow: getMeasurementArrow(
      stitchMargin.plus(stitchHoleDistanceGap).toNumber(),
      stitchHoleDistanceArrowY,
      secondHoleCenter.minus(stitchHoleDistanceGap).toNumber(),
      stitchHoleDistanceArrowY,
    ),
    stitchMarginArrow: getMeasurementArrow(
      stitchMarginX.toNumber(),
      marginArrowTop,
      stitchMarginX.toNumber(),
      stitchMargin.minus(marginArrowBottomGap).toNumber(),
    ),
    stitchHoleLengthArrow: getMeasurementArrow(
      lastHole.start.x.plus(stitchHoleLengthOffset).toNumber(),
      stitchHoleLengthArrowBottom,
      lastHole.end.x.plus(stitchHoleLengthOffset).toNumber(),
      lastHole.end.y.toNumber(),
    ),
    stitchHoleDistanceX: positionInViewBox(firstIntervalCenter),
    stitchHoleDistanceY: cardOffset(stitchHoleDistanceArrowY),
    stitchMarginX: positionInViewBox(stitchMarginX),
    stitchHoleLengthX: positionInViewBox(lastHoleCenter.plus(stitchHoleLengthOffset)),
    stitchHoleLengthY: cardOffset(stitchHoleLengthArrowBottom),
  }
}
