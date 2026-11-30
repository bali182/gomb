import { Box, Card, Flex, Splitter, type SplitterPanelData, type SplitterResizeEndDetails } from '@chakra-ui/react'
import { useCallback, type FC, type ReactNode } from 'react'
import { useGlobalSettings } from '../hooks/useGlobalSettings'
import { isDefined } from '../utils/isDefined'

const panels: SplitterPanelData[] = [
  { id: 'draw-area', collapsible: false },
  { id: 'tree', resizeBehavior: 'preserve-pixel-size', maxSize: 50 },
]

type EditorFrameProps = {
  toolbar: ReactNode
  subProjectTabs: ReactNode
  drawArea: ReactNode
  tree?: ReactNode
  onToolbarClickCapture?: () => void
}

export const EditorFrame: FC<EditorFrameProps> = ({
  toolbar,
  subProjectTabs,
  drawArea,
  tree,
  onToolbarClickCapture,
}) => {
  const { settings, setUISettings } = useGlobalSettings()
  const handleResizeEnd = useCallback(
    ({ size }: SplitterResizeEndDetails): void => {
      setUISettings({ splitterSizes: [size[0], size[1]] })
    },
    [setUISettings],
  )
  const drawing = (
    <Box height="100%" minHeight="0" minWidth="0" overflow="hidden" position="relative">
      {drawArea}
      <Flex
        left="3"
        position="absolute"
        right="3"
        top="3"
        zIndex="1"
        alignItems="start"
        gap="3"
        justifyContent="space-between"
        minWidth="0"
        onClickCapture={onToolbarClickCapture}
      >
        {toolbar}
      </Flex>
    </Box>
  )
  return (
    <Flex direction="column" height="100%" minHeight="0" minWidth="0">
      {isDefined(tree) ? (
        <Splitter.Root
          defaultSize={settings.ui.splitterSizes}
          flex="1"
          minHeight="0"
          minWidth="0"
          orientation="horizontal"
          onResizeEnd={handleResizeEnd}
          panels={panels}
        >
          <Splitter.Panel id="draw-area" minHeight="0" minWidth="0">
            {drawing}
          </Splitter.Panel>
          <Splitter.ResizeTrigger id="draw-area:tree" mt="3" mb="3">
            <Splitter.ResizeTriggerIndicator />
          </Splitter.ResizeTrigger>
          <Splitter.Panel id="tree" minHeight="0" minWidth="0">
            <Box height="100%" minHeight="0" minWidth="0" pb="3" pr="3" pt="3">
              <Card.Root bg="bg.panel" height="100%" minHeight="0" minWidth="0" overflow="hidden">
                {tree}
              </Card.Root>
            </Box>
          </Splitter.Panel>
        </Splitter.Root>
      ) : (
        <Box flex="1" minHeight="0" minWidth="0">
          {drawing}
        </Box>
      )}
      <Box
        bg="bg.panel"
        borderColor="border"
        borderTopWidth="1px"
        flexShrink="0"
        overflowX="auto"
        overflowY="hidden"
        width="100%"
      >
        <Box minWidth="100%" width="max-content">
          {subProjectTabs}
        </Box>
      </Box>
    </Flex>
  )
}
