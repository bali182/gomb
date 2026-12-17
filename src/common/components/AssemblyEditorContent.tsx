import { useAtomValue } from 'jotai'
import type { FC } from 'react'
import { AssemblyTreeProvider } from '../contexts/AssemblyTreeContext'
import { DrawAreaContext } from '../contexts/DrawAreaContext'
import { useAssembly } from '../hooks/useAssembly'
import { useAssemblyDrawArea } from '../hooks/useAssemblyDrawArea'
import { useMeasurement } from '../hooks/useMeasurement'
import { floatingEditorTabsAtom } from '../state/floatingEditorTabsAtom'
import { AssemblyEditorTree } from './assembly-trees/AssemblyEditorTree'
import { AssemblyEditorDrawArea } from './AssemblyEditorDrawArea'
import { EditorMenu, type EditorMenuProps } from './editor-menu/EditorMenu'
import { EditorFrame } from './EditorFrame'
import { EditorSubProjectTabs } from './EditorSubProjectTabs'
import { GlobalSettingsButton } from './GlobalSettingsButton'
import { SubProjectComputationState } from './SubProjectComputationState'

export const AssemblyEditorContent: FC<EditorMenuProps> = ({ menu, projects }) => {
  const { assembly } = useAssembly()
  const { isMeasuring } = useMeasurement()
  const editorTabs = useAtomValue(floatingEditorTabsAtom)
  const drawAreaContext = useAssemblyDrawArea({ isInteractive: !isMeasuring, editorTabs })
  return (
    <DrawAreaContext.Provider value={drawAreaContext}>
      <AssemblyTreeProvider key={assembly.id}>
        <EditorFrame
          toolbar={
            <>
              <EditorMenu menu={menu} projects={projects} />
              <GlobalSettingsButton />
            </>
          }
          onToolbarClickCapture={drawAreaContext.selection.clearSelection}
          subProjectTabs={<EditorSubProjectTabs />}
          drawArea={
            <SubProjectComputationState>
              <AssemblyEditorDrawArea />
            </SubProjectComputationState>
          }
          tree={<AssemblyEditorTree />}
        />
      </AssemblyTreeProvider>
    </DrawAreaContext.Provider>
  )
}
