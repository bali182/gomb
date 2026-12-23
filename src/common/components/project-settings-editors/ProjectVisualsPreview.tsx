import { Box, Grid, chakra } from '@chakra-ui/react'
import BigNumber from 'bignumber.js'
import type { PropsWithChildren, ReactNode } from 'react'

import { STROKE_THICKNESS, THREAD_THICKNESS } from '../../constants/drawing'
import { ZERO } from '../../constants/layout'
import { padBoundingRect } from '../../logic/geometryUtils'
import type { EditableSchema } from '../../schemas/editable'
import type { NumberPointSchema, RectSchema } from '../../schemas/geometry'
import type { IssuesSchema } from '../../schemas/issues'
import type { ProjectSchema } from '../../schemas/project'
import type { ColorSettingsSchema } from '../../schemas/settings'
import type { StitchLineCommonConfigSchema } from '../../schemas/stitching'
import { getViewBox } from '../../utils/getViewBox'
import { isDefined } from '../../utils/isDefined'
import { ProjectSettingCard } from './ProjectSettingCard'

export type ProjectVisualsEditorProps = {
  project: ProjectSchema
  editable: EditableSchema<ProjectSchema>
  issues: IssuesSchema<ProjectSchema>
  onChange: (editable: EditableSchema<ProjectSchema>) => void
}

type ProjectVisualsPreviewProps = {
  colorSettings: ColorSettingsSchema
  stitchingSettings: StitchLineCommonConfigSchema
  pocketItem?: ReactNode
  leather?: ReactNode
  outline?: ReactNode
  stitchLine?: ReactNode
  stitchHole?: ReactNode
  thread?: ReactNode
}

const pocketBounds: RectSchema = {
  x: ZERO,
  y: ZERO,
  width: new BigNumber(103.1),
  height: new BigNumber(67.76),
}
const previewBounds = padBoundingRect(pocketBounds, STROKE_THICKNESS / 2)
const viewBox = getViewBox(previewBounds)
const columnCount = 3
const stitchLineY = 64.26

export const ProjectVisualsPreview = ({
  colorSettings,
  stitchingSettings,
  pocketItem,
  leather,
  outline,
  stitchLine,
  stitchHole,
  thread,
}: ProjectVisualsPreviewProps) => (
  <Grid
    containerType="inline-size"
    gridTemplateColumns={`repeat(${columnCount}, minmax(0, 1fr))`}
    maxW="xl"
    mx="auto"
    px="6"
    rowGap="1.5"
    w="full"
  >
    <PreviewSlot column={1} target={{ x: 12, y: 12 }} above>
      {pocketItem}
    </PreviewSlot>
    <PreviewSlot column={2} target={{ x: 49.6665, y: 3.5 }} above>
      {leather}
    </PreviewSlot>
    <PreviewSlot column={3} target={{ x: 87.333, y: 0 }} above>
      {outline}
    </PreviewSlot>
    <Box gridColumn="1 / -1" gridRow={2} minW="0">
      <PocketDrawing colorSettings={colorSettings} stitchingSettings={stitchingSettings} />
    </Box>
    <PreviewSlot column={1} target={{ x: 12, y: stitchLineY }}>
      {stitchLine}
    </PreviewSlot>
    <PreviewSlot column={2} target={{ x: 49.6665, y: stitchLineY }}>
      {stitchHole}
    </PreviewSlot>
    <PreviewSlot column={3} target={{ x: 87.333, y: 64.7555 }}>
      {thread}
    </PreviewSlot>
  </Grid>
)

type PreviewSlotProps = PropsWithChildren<{
  column: number
  target: NumberPointSchema
  above?: boolean
}>

const PreviewSlot = ({ column, target, above = false, children }: PreviewSlotProps) => {
  if (!isDefined(children)) {
    return null
  }

  const columnCenter = (column - 0.5) / columnCount
  const edgeY = above ? previewBounds.y : previewBounds.y.plus(previewBounds.height)
  const previewWidth = previewBounds.width.toNumber()
  const horizontalOffset = ((target.x - previewBounds.x.toNumber()) / previewWidth - columnCenter) * 100
  const verticalOffset = ((target.y - edgeY.toNumber()) / previewWidth) * 100

  return (
    <Box
      alignSelf={above ? 'end' : 'start'}
      gridColumn={column}
      gridRow={above ? 1 : 3}
      minW="0"
      px="1"
      transform={`translate(${horizontalOffset}cqw, ${verticalOffset}cqw)`}
      zIndex="1"
    >
      <ProjectSettingCard.Frame arrowPosition={above ? 'bottom' : 'top'} maxW="32" mx="auto" w="full">
        {children}
      </ProjectSettingCard.Frame>
    </Box>
  )
}

type PocketDrawingProps = {
  colorSettings: ColorSettingsSchema
  stitchingSettings: StitchLineCommonConfigSchema
}

const PocketDrawing = ({ colorSettings, stitchingSettings }: PocketDrawingProps) => (
  <chakra.svg aria-hidden="true" display="block" w="full" h="auto" viewBox={viewBox}>
    <g stroke={colorSettings.strokeColor} strokeWidth={STROKE_THICKNESS}>
      <path d={ROOT_PANEL_PATH} fill={colorSettings.leatherColor} />
      <path d={CARD_PATH} fill={colorSettings.pocketItemColor} />
      <path d={POCKET_PATH} fill={colorSettings.leatherColor} />
    </g>
    <g fill="none">
      <path
        d={STITCH_LINE_PATH}
        stroke={colorSettings.stitchLineColor}
        strokeWidth={stitchingSettings.stitchLineThickness}
      />
      <path
        d={STITCH_HOLES_PATH}
        stroke={colorSettings.stitchHoleColor}
        strokeWidth={stitchingSettings.stitchHoleThickness}
        strokeLinecap="round"
      />
      <path d={THREAD_PATH} stroke={colorSettings.threadColor} strokeWidth={THREAD_THICKNESS} strokeLinecap="round" />
    </g>
  </chakra.svg>
)

const ROOT_PANEL_PATH =
  'M 10 0 L 93.1 0 A 10 10 0 0 1 103.1 10 L 103.1 57.76 A 10 10 0 0 1 93.1 67.76 L 10 67.76 A 10 10 0 0 1 0 57.76 L 0 10 A 10 10 0 0 1 10 0 Z'
const CARD_PATH =
  'M 11.93 7.02 L 91.17 7.02 A 3.18 3.18 0 0 1 94.35 10.2 L 94.35 57.82 A 3.18 3.18 0 0 1 91.17 61 L 11.93 61 A 3.18 3.18 0 0 1 8.75 57.82 L 8.75 10.2 A 3.18 3.18 0 0 1 11.93 7.02 Z'
const POCKET_PATH =
  'M 0 16.8 L 8.00195336082771523259 16.8 A 28 28 0 0 1 20.63276959685534676625 19.81075268817204301075 A 65 65 0 0 0 49.95430728763377711225 26.8 L 53.14569271236622288775 26.8 A 65 65 0 0 0 82.46723040314465323375 19.81075268817204301075 A 28 28 0 0 1 95.09804663917228476741 16.8 L 103.1 16.8 L 103.1 57.76 A 10 10 0 0 1 93.1 67.76 L 10 67.76 A 10 10 0 0 1 0 57.76 Z'
const STITCH_LINE_PATH = `M 99.6 15 L 99.6 57.76 A 6.5 6.5 0 0 1 93.1 ${stitchLineY} L 10 ${stitchLineY} A 6.5 6.5 0 0 1 3.5 57.76 L 3.5 15`

const STITCH_HOLES_PATH = [
  'M 98.999 14.399 L 100.201 15.601',
  'M 98.999 18.249 L 100.201 19.451',
  'M 98.999 22.099 L 100.201 23.301',
  'M 98.999 25.949 L 100.201 27.151',
  'M 98.999 29.799 L 100.201 31.001',
  'M 98.999 33.649 L 100.201 34.851',
  'M 98.999 37.499 L 100.201 38.701',
  'M 98.999 41.349 L 100.201 42.551',
  'M 98.999 45.199 L 100.201 46.401',
  'M 98.999 49.049 L 100.201 50.251',
  'M 98.999 52.899 L 100.201 54.101',
  'M 98.999 56.749 L 100.201 57.951',
  'M 98.4743 60.2651 L 98.8911 61.9132',
  'M 96.1144 62.8661 L 95.5257 64.4609',
  'M 92.6176 63.659 L 91.4155 64.861',
  'M 88.7676 63.659 L 87.5655 64.861',
  'M 84.9176 63.659 L 83.7155 64.861',
  'M 81.0676 63.659 L 79.8655 64.861',
  'M 77.2176 63.659 L 76.0155 64.861',
  'M 73.3676 63.659 L 72.1655 64.861',
  'M 69.5176 63.659 L 68.3155 64.861',
  'M 65.6676 63.659 L 64.4655 64.861',
  'M 61.8176 63.659 L 60.6155 64.861',
  'M 57.9676 63.659 L 56.7655 64.861',
  'M 54.1176 63.659 L 52.9155 64.861',
  'M 50.2676 63.659 L 49.0655 64.861',
  'M 46.4176 63.659 L 45.2155 64.861',
  'M 42.5676 63.659 L 41.3655 64.861',
  'M 38.7176 63.659 L 37.5155 64.861',
  'M 34.8676 63.659 L 33.6655 64.861',
  'M 31.0176 63.659 L 29.8155 64.861',
  'M 27.1676 63.659 L 25.9655 64.861',
  'M 23.3176 63.659 L 22.1155 64.861',
  'M 19.4676 63.659 L 18.2655 64.861',
  // Ommited, to make the stitch "guide"/line visible
  //  'M 15.6176 63.659 L 14.4155 64.861',
  //  'M 11.7676 63.659 L 10.5655 64.861',
  //  'M 8.1511 63.3939 L 6.5642 64.0035',
  'M 5.2881 61.3596 L 3.6347 60.9645',
  'M 4.101 58.0351 L 2.899 56.833',
  'M 4.101 54.1851 L 2.899 52.983',
  'M 4.101 50.3351 L 2.899 49.133',
  'M 4.101 46.4851 L 2.899 45.283',
  'M 4.101 42.6351 L 2.899 41.433',
  'M 4.101 38.7851 L 2.899 37.583',
  'M 4.101 34.9351 L 2.899 33.733',
  'M 4.101 31.0851 L 2.899 29.883',
  'M 4.101 27.2351 L 2.899 26.033',
  'M 4.101 23.3851 L 2.899 22.183',
  'M 4.101 19.5351 L 2.899 18.333',
  'M 4.101 15.6851 L 2.899 14.483',
].join(' ')

const THREAD_PATH = [
  'M 100.201 15.601 L 98.999 18.249',
  'M 100.201 19.451 L 98.999 22.099',
  'M 100.201 23.301 L 98.999 25.949',
  'M 100.201 27.151 L 98.999 29.799',
  'M 100.201 31.001 L 98.999 33.649',
  'M 100.201 34.851 L 98.999 37.499',
  'M 100.201 38.701 L 98.999 41.349',
  'M 100.201 42.551 L 98.999 45.199',
  'M 100.201 46.401 L 98.999 49.049',
  'M 100.201 50.251 L 98.999 52.899',
  'M 100.201 54.101 L 98.999 56.749',
  'M 100.201 57.951 L 98.4743 60.2651',
  'M 98.8911 61.9132 L 96.1144 62.8661',
  'M 95.5257 64.4609 L 92.6176 63.659',
  'M 91.4155 64.861 L 88.7676 63.659',
  'M 87.5655 64.861 L 84.9176 63.659',
  'M 83.7155 64.861 L 81.0676 63.659',
  'M 79.8655 64.861 L 77.2176 63.659',
  'M 76.0155 64.861 L 73.3676 63.659',
  'M 72.1655 64.861 L 69.5176 63.659',
  'M 68.3155 64.861 L 65.6676 63.659',
  'M 64.4655 64.861 L 61.8176 63.659',
  'M 60.6155 64.861 L 57.9676 63.659',
  'M 56.7655 64.861 L 54.1176 63.659',
  // Omitted to make the stitch holes visible.
  //  'M 52.9155 64.861 L 50.2676 63.659',
  //  'M 49.0655 64.861 L 46.4176 63.659',
  'M 45.2155 64.861 L 42.5676 63.659',
  'M 41.3655 64.861 L 38.7176 63.659',
  'M 37.5155 64.861 L 34.8676 63.659',
  'M 33.6655 64.861 L 31.0176 63.659',
  'M 29.8155 64.861 L 27.1676 63.659',
  'M 25.9655 64.861 L 23.3176 63.659',
  'M 22.1155 64.861 L 19.4676 63.659',

  // Ommited to make the stitch "guide"/line visible.
  //  'M 18.2655 64.861 L 15.6176 63.659',
  //  'M 14.4155 64.861 L 11.7676 63.659',
  //  'M 10.5655 64.861 L 8.1511 63.3939',
  //  'M 6.5642 64.0035 L 5.2881 61.3596',
  'M 3.6347 60.9645 L 4.101 58.0351',
  'M 2.899 56.833 L 4.101 54.1851',
  'M 2.899 52.983 L 4.101 50.3351',
  'M 2.899 49.133 L 4.101 46.4851',
  'M 2.899 45.283 L 4.101 42.6351',
  'M 2.899 41.433 L 4.101 38.7851',
  'M 2.899 37.583 L 4.101 34.9351',
  'M 2.899 33.733 L 4.101 31.0851',
  'M 2.899 29.883 L 4.101 27.2351',
  'M 2.899 26.033 L 4.101 23.3851',
  'M 2.899 22.183 L 4.101 19.5351',
  'M 2.899 18.333 L 4.101 15.6851',
].join(' ')
