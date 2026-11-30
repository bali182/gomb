import { Box } from '@chakra-ui/react'
import { useEffect, type FC } from 'react'
import { useDrawAreaContext } from '../contexts/DrawAreaContext'
import { useDrawAreaTurn } from '../hooks/useDrawAreaTurn'
import { useMeasurement } from '../hooks/useMeasurement'
import { isDefined } from '../utils/isDefined'
import { DrawArea } from './DrawArea'
import { FloatingEditors } from './FloatingEditors'
import { SelectionBreadcrumb } from './SelectionBreadcrumb'
import { SubProjectComputationFeedback } from './SubProjectComputationFeedback'

export const AssemblyEditorDrawArea: FC = () => {
  const { selection } = useDrawAreaContext()
  const { stopMeasuring } = useMeasurement()
  const { presentation, floatingEditorsVisible } = useDrawAreaTurn()
  useEffect(() => {
    if (isDefined(selection.selected)) {
      stopMeasuring()
    }
  }, [selection.selected, stopMeasuring])
  return (
    <>
      {isDefined(presentation) && <DrawArea presentation={presentation} />}
      {floatingEditorsVisible && <FloatingEditors />}
      <Box position="absolute" left="3" right="3" bottom="3" zIndex="popover" pointerEvents="none">
        <Box width="fit-content" maxWidth="full" pointerEvents="auto">
          <SelectionBreadcrumb />
        </Box>
      </Box>
      <SubProjectComputationFeedback />
    </>
  )
}
