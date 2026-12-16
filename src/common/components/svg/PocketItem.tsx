import type { FC } from 'react'
import { useDrawAreaContext } from '../../contexts/DrawAreaContext'
import { usePath } from '../../hooks/usePath'
import { usePocketItemEditorReference } from '../../hooks/usePocketItemEditorReference'
import type { PocketSchema } from '../../schemas/components'
import type { DrawAreaPocketItemStyleParams } from '../../schemas/drawArea'
import type { PathSchema } from '../../schemas/geometry'
import type { PocketItemSchema } from '../../schemas/pocketItem'
import { SelectionPortal } from './SelectionPortal'

type PocketItemProps = {
  pocketItem: PocketItemSchema
  owner: PocketSchema
  path: PathSchema
}

export const PocketItem: FC<PocketItemProps> = ({ owner, pocketItem, path }) => {
  const { isInteractive, pocketItemStyles, selection } = useDrawAreaContext()
  const pathData = usePath(path)
  const styleParams: DrawAreaPocketItemStyleParams = { owner, pocketItem }
  const strokeWidth = pocketItemStyles.getStrokeThickness(styleParams)

  return (
    <>
      <path
        d={pathData}
        data-pocket-item-occurrence-id={pocketItem.id}
        data-pocket-item-owner-id={owner.id}
        pointerEvents="none"
        fill={pocketItemStyles.getBackgroundColor(styleParams)}
        stroke={pocketItemStyles.getStrokeColor(styleParams)}
        strokeWidth={strokeWidth}
      />
      {isInteractive && selection.isSelected(pocketItem) && (
        <PocketItemReferenceOutline
          itemId={pocketItem.id}
          ownerId={owner.id}
          pathData={pathData}
          strokeWidth={strokeWidth}
        />
      )}
    </>
  )
}

type PocketItemReferenceOutlineProps = {
  itemId: string
  ownerId: string
  pathData: string
  strokeWidth: number | undefined
}

const PocketItemReferenceOutline: FC<PocketItemReferenceOutlineProps> = ({
  itemId,
  ownerId,
  pathData,
  strokeWidth,
}) => {
  const { selectionStyles } = useDrawAreaContext()
  const { pocket } = usePocketItemEditorReference(itemId)

  if (pocket?.id !== ownerId) {
    return null
  }

  return (
    <SelectionPortal>
      <path
        d={pathData}
        pointerEvents="none"
        fill="none"
        stroke={selectionStyles.getSelectionColor()}
        strokeWidth={strokeWidth}
      />
    </SelectionPortal>
  )
}
