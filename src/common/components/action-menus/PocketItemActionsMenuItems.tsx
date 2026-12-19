import { Menu } from '@chakra-ui/react'
import type { FC } from 'react'
import { PiArrowClockwise } from 'react-icons/pi'
import { useTranslation } from '../../hooks/useTranslation'
import { EditorActionMenuItem } from '../common/EditorActionMenuItem'

type PocketItemMenuItemProps = {
  disabled?: boolean
  onSelect: () => void
}

export const RotatePocketItemMenuItem: FC<PocketItemMenuItemProps> = ({ disabled, onSelect }) => {
  const { t } = useTranslation()
  return (
    <EditorActionMenuItem value="rotate" disabled={disabled} onSelect={onSelect}>
      <PiArrowClockwise />
      <Menu.ItemText>{t.project.editors.actions.pocketItems.rotate}</Menu.ItemText>
    </EditorActionMenuItem>
  )
}
