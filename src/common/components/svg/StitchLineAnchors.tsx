import type { FC } from 'react'
import { useAssembly } from '../../hooks/useAssembly'
import { useComputedAssembly } from '../../hooks/useComputedAssembly'
import { reflectRectHorizontally } from '../../logic/geometryUtils'
import { isDefined } from '../../utils/isDefined'
import { selection } from '../../utils/selection/selection'

type StitchLineAnchorsProps = {
  faceIdAboveRoot: string
}

export const StitchLineAnchors: FC<StitchLineAnchorsProps> = ({ faceIdAboveRoot }) => {
  const { accessor } = useAssembly()
  const { computedAccessor } = useComputedAssembly()
  const root = computedAccessor.component.rootPanel()
  const axisX = root.boundingRect.x.plus(root.boundingRect.width.dividedBy(2))

  return (
    <>
      {accessor.stitchLine.stitchLines().map((stitchLine) => {
        const computed = computedAccessor.optional.stitchLine.byId(stitchLine.id)
        const route = computed?.routes[0]
        if (!isDefined(computed) || !isDefined(route)) {
          return null
        }

        const bounds =
          route.faceId === faceIdAboveRoot
            ? computed.boundingRect
            : reflectRectHorizontally(computed.boundingRect, axisX)
        const selectionId = selection.create.stitchLine(stitchLine)

        return (
          <rect
            key={selectionId}
            data-tree-draw-area-selection-id={selectionId}
            x={bounds.x.toNumber()}
            y={bounds.y.toNumber()}
            width={bounds.width.toNumber()}
            height={bounds.height.toNumber()}
            fill="transparent"
            pointerEvents="none"
          />
        )
      })}
    </>
  )
}
