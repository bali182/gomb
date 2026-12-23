import { type FC } from 'react'

import { AboutGroup } from '../../../common/components/editor-menu/groups/AboutGroup'
import { ComponentsVisibilityMenuGroup } from '../../../common/components/editor-menu/groups/ComponentsVisibilityMenuGroup'
import { ExportMenuGroup } from '../../../common/components/editor-menu/groups/ExportMenuGroup'
import { MeasurementMenuGroup } from '../../../common/components/editor-menu/groups/MeasurementMenuGroup'
import { ScalingMenuGroup } from '../../../common/components/editor-menu/groups/ScalingMenuGroup'
import { StepIncrementMenuGroup } from '../../../common/components/editor-menu/groups/StepIncrementMenuGroup'
import { StitchingVisibilityMenuGroup } from '../../../common/components/editor-menu/groups/StitchingVisibilityMenuGroup'
import { UndoRedoMenuGroup } from '../../../common/components/editor-menu/groups/UndoRedoMenuGroup'
import { AboutMenu, EditMenu, FileMenu, ViewMenu } from '../../../common/components/editor-menu/Menus'
import { ElectronFileManagementMenuGroup } from './groups/ElectronFileManagementMenuGroup'

export const ElectronEditorMenu: FC = () => {
  return (
    <>
      <FileMenu>
        <ElectronFileManagementMenuGroup />
        <ExportMenuGroup />
      </FileMenu>
      <EditMenu>
        <UndoRedoMenuGroup />
        <StepIncrementMenuGroup />
        <MeasurementMenuGroup />
      </EditMenu>
      <ViewMenu>
        <ComponentsVisibilityMenuGroup />
        <StitchingVisibilityMenuGroup />
        <ScalingMenuGroup />
      </ViewMenu>
      <AboutMenu>
        <AboutGroup />
      </AboutMenu>
    </>
  )
}
