import type { Menu } from '@chakra-ui/react'
import { useCallback, type FC } from 'react'

import { useOptionalSubProject } from '../../hooks/useOptionalSubProject'
import { EditorMenuItem } from './EditorMenuItem'

export const EditorActionMenuItem: FC<Menu.ItemProps> = ({ onSelect, disabled, ...props }) => {
  const { isComputing, setEditingInputId } = useOptionalSubProject()

  const handleSelect = useCallback((): void => {
    setEditingInputId(undefined)
    onSelect?.()
  }, [onSelect, setEditingInputId])

  return <EditorMenuItem {...props} disabled={disabled} readOnly={isComputing} onSelect={handleSelect} />
}
