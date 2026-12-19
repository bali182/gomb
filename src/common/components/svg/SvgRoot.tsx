import { CSSProperties } from 'react'
import { VIEWBOX_PADDING } from '../../constants/drawing'
import { useDrawAreaContext } from '../../contexts/DrawAreaContext'
import { useComputedAssembly } from '../../hooks/useComputedAssembly'
import { useMeasurement } from '../../hooks/useMeasurement'
import { svgLabelsPortalRef, svgSelectionPortalRef } from '../../portalRefs'
import { getViewBox } from '../../utils/getViewBox'
import { MeasurementOverlay } from './MeasurementOverlay'
import { PocketItemStitchMask } from './PocketItemStitchMask'
import { RootPanel } from './RootPanel'
import { StitchLineAnchors } from './StitchLineAnchors'

const noOutline: CSSProperties = {
  outline: 'none',
}

type SvgRootProps = {
  faceIdAboveRoot: string
  overlaysVisible?: boolean
}

export const SvgRoot = ({ faceIdAboveRoot, overlaysVisible = true }: SvgRootProps) => {
  const { isShowingPocketItems } = useDrawAreaContext()
  const { isMeasuring } = useMeasurement()
  const { computedAssembly: computedProject } = useComputedAssembly()

  const viewBox = getViewBox(computedProject.viewBox, VIEWBOX_PADDING)
  const svgWidth = computedProject.viewBox.width.plus(VIEWBOX_PADDING * 2)
  const svgHeight = computedProject.viewBox.height.plus(VIEWBOX_PADDING * 2)

  return (
    <svg
      width={`${svgWidth.toString()}mm`}
      height={`${svgHeight.toString()}mm`}
      style={{ display: 'block' }}
      viewBox={viewBox}
    >
      <defs>
        {isShowingPocketItems && (
          <PocketItemStitchMask componentId={computedProject.root} faceIdAboveRoot={faceIdAboveRoot} />
        )}
      </defs>
      <RootPanel componentId={computedProject.root} nestingLevel={0} faceIdAboveRoot={faceIdAboveRoot} />
      <StitchLineAnchors faceIdAboveRoot={faceIdAboveRoot} />
      <g ref={svgSelectionPortalRef} visibility={overlaysVisible ? undefined : 'hidden'} pointerEvents="none" />
      <g
        ref={svgLabelsPortalRef}
        pointerEvents="none"
        style={noOutline}
        visibility={overlaysVisible ? undefined : 'hidden'}
      />
      <g visibility={overlaysVisible ? undefined : 'hidden'}>{isMeasuring && <MeasurementOverlay />}</g>
    </svg>
  )
}
