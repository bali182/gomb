import { useCallback, type FC, type MouseEvent } from 'react'
import { useDrawAreaContext } from '../../contexts/DrawAreaContext'
import { usePath } from '../../hooks/usePath'
import type { PocketSchema } from '../../schemas/components'
import type { DrawAreaPocketItemStyleParams } from '../../schemas/drawArea'
import type { PathSchema } from '../../schemas/geometry'
import type { PocketItemSchema } from '../../schemas/pocketItem'
import { selection as selectionIds } from '../../utils/selection/selection'
import { SelectionPortal } from './SelectionPortal'

type PocketItemProps = {
  pocketItem: PocketItemSchema
  owner: PocketSchema
  path: PathSchema
}

export const PocketItem: FC<PocketItemProps> = ({ owner, pocketItem, path }) => {
  const { isInteractive, pocketItemStyles, selection, selectionStyles } = useDrawAreaContext()
  const pathData = usePath(path)
  const styleParams: DrawAreaPocketItemStyleParams = { owner, pocketItem }
  const fill = pocketItemStyles.getBackgroundColor(styleParams)
  const stroke = pocketItemStyles.getStrokeColor(styleParams)
  const strokeWidth = pocketItemStyles.getStrokeThickness(styleParams)
  const referenceId = selectionIds.create.pocketItemReference(owner.id, pocketItem.id)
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
      <path
        d={pathData}
        data-tree-draw-area-selection-id={referenceId}
        pointerEvents={isInteractive ? 'all' : 'none'}
        fill={fill}
        stroke={stroke}
        strokeWidth={strokeWidth}
        onPointerEnter={isInteractive ? handlePointerEnter : undefined}
        onPointerLeave={isInteractive ? selection.clearHover : undefined}
        onClick={isInteractive ? handleClick : undefined}
      />
      {isInteractive && isHighlighted && (
        <SelectionPortal>
          <path
            d={pathData}
            pointerEvents="none"
            fill="none"
            stroke={selectionStyles.getSelectionColor()}
            strokeWidth={strokeWidth}
          />
        </SelectionPortal>
      )}
    </>
  )
}
