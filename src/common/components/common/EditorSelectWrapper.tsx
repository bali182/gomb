import { Select } from '@chakra-ui/react'
import { useCallback, type ReactElement } from 'react'

import { useOptionalSubProject } from '../../hooks/useOptionalSubProject'

export const EditorSelectWrapper = <T extends string>({
  onValueChange,
  readOnly,
  ...props
}: Select.RootProps<T>): ReactElement => {
  const { isComputing, setEditingInputId } = useOptionalSubProject()
  const isReadOnly = readOnly || isComputing

  const handleChange = useCallback(
    (details: Select.ValueChangeDetails<T>): void => {
      if (isReadOnly) {
        return
      }
      setEditingInputId(undefined)
      onValueChange?.(details)
    },
    [isReadOnly, onValueChange, setEditingInputId],
  )

  return <Select.Root {...props} readOnly={isReadOnly} onValueChange={handleChange} />
}
