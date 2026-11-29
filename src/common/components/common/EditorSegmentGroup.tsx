import { SegmentGroup } from '@chakra-ui/react'
import { useCallback, type FC } from 'react'

import { useOptionalSubProject } from '../../hooks/useOptionalSubProject'

export const EditorSegmentGroup: FC<SegmentGroup.RootProps> = ({ onValueChange, ...props }) => {
  const { isComputing, setEditingInputId } = useOptionalSubProject()

  const handleChange = useCallback(
    (details: SegmentGroup.ValueChangeDetails): void => {
      if (isComputing) {
        return
      }
      setEditingInputId(undefined)
      onValueChange?.(details)
    },
    [isComputing, onValueChange, setEditingInputId],
  )

  return <SegmentGroup.Root {...props} aria-readonly={isComputing} onValueChange={handleChange} />
}
