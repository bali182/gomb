import { useCallback, type FC, type MouseEvent } from 'react'
import { useDrawAreaContext } from '../../contexts/DrawAreaContext'
import { useAssembly } from '../../hooks/useAssembly'
import { useComputedAssembly } from '../../hooks/useComputedAssembly'
import { usePath } from '../../hooks/usePath'
import type { DrawAreaPocketItemStyleParams } from '../../schemas/drawArea'
import { selection as selectionIds } from '../../utils/selection/selection'
import { PureSvgClosedPath } from './PureSvgClosedPath'
import { SelectionPortal } from './SelectionPortal'

type PocketItemProps = {
  pocketId: string
  itemId: string
}

export const PocketItem: FC<PocketItemProps> = ({ pocketId, itemId }) => {
  const { isInteractive, pocketItemStyles, selection, selectionStyles } = useDrawAreaContext()
  const { accessor } = useAssembly()
  const { computedAccessor } = useComputedAssembly()
  const owner = accessor.component.pocket(pocketId)
  const { item: pocketItem, path, boundingRect } = computedAccessor.component.pocketItem(pocketId, itemId)
  const pathData = usePath(path)
  const styleParams: DrawAreaPocketItemStyleParams = { owner, pocketItem }
  const fill = pocketItemStyles.getBackgroundColor(styleParams)
  const stroke = pocketItemStyles.getStrokeColor(styleParams)
  const strokeWidth = pocketItemStyles.getStrokeThickness(styleParams)
  const selectionColor = selectionStyles.getSelectionColor()
  const referenceId = selectionIds.create.pocketItemReference(pocketId, itemId)
  const isHighlighted = selection.selected === referenceId || selection.hovered === referenceId

  const handlePointerEnter = useCallback((): void => {
    selection.hover(referenceId)
  }, [selection, referenceId])

  const handleClick = useCallback(
    (event: MouseEvent<SVGPathElement>): void => {
      event.stopPropagation()
      selection.select(referenceId)
    },
    [referenceId, selection],
  )

  return (
    <>
      <PureSvgClosedPath
        mode="normal"
        path={pathData}
        selectionId={referenceId}
        boundingRect={boundingRect}
        fillColor={fill}
        strokeColor={stroke}
        strokeWidth={strokeWidth}
        selectionColor={selectionColor}
        disablePointerEvents={!isInteractive}
        onPointerEnter={handlePointerEnter}
        onPointerLeave={selection.clearHover}
        onClick={handleClick}
      />
      {isInteractive && isHighlighted && (
        <SelectionPortal>
          <PureSvgClosedPath
            mode="selected"
            path={pathData}
            selectionId={referenceId}
            boundingRect={boundingRect}
            fillColor={fill}
            strokeColor={stroke}
            strokeWidth={strokeWidth}
            selectionColor={selectionColor}
          />
        </SelectionPortal>
      )}
    </>
  )
}
