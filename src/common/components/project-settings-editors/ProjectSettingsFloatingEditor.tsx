import { Popover, Portal, Tabs } from '@chakra-ui/react'
import type { FC } from 'react'
import { PiWalletDuotone } from 'react-icons/pi'
import { ProjectSettingsEditorTabs } from '../../constants/editorTabs'
import { useFloatingEditorTab } from '../../hooks/useFloatingEditorTab'
import { useTranslation } from '../../hooks/useTranslation'
import { portalRef } from '../../portalRefs'
import type { EditableSchema } from '../../schemas/editable'
import type { IssuesSchema } from '../../schemas/issues'
import type { ProjectSchema } from '../../schemas/project'
import { IdentityFloatingEditorHeader } from '../common/IdentityFloatingEditorHeader'
import { ProjectColorsEditor } from './ProjectColorsEditor'
import { ProjectStitchingSection } from './ProjectStitchingSection'
import { ProjectStrokeEditor } from './ProjectStrokeEditor'

type ProjectSettingsFloatingEditorProps = {
  project: ProjectSchema
  editable: EditableSchema<ProjectSchema>
  issues: IssuesSchema<ProjectSchema>
  onChange: (updated: EditableSchema<ProjectSchema>) => void
}

export const ProjectSettingsFloatingEditor: FC<ProjectSettingsFloatingEditorProps> = ({
  project,
  editable,
  issues,
  onChange,
}) => {
  const { t } = useTranslation()
  const { activeTab, onTabChange } = useFloatingEditorTab({
    modelId: project.id,
    defaultTab: ProjectSettingsEditorTabs.stitching,
    tabs: ProjectSettingsEditorTabs,
  })

  return (
    <Portal container={portalRef}>
      <Popover.Positioner>
        <Popover.Content width="2xl" display="flex" flexDirection="column" zIndex="popover">
          <Popover.Arrow />
          <IdentityFloatingEditorHeader<ProjectSchema>
            editable={editable}
            icon={<PiWalletDuotone />}
            issues={issues}
            onChange={onChange}
          />
          <Tabs.Root value={activeTab} onValueChange={onTabChange}>
            <Tabs.List px="4">
              <Tabs.Trigger value={ProjectSettingsEditorTabs.stitching}>
                {t.project.editors.tabs.project.stitching}
              </Tabs.Trigger>
              <Tabs.Trigger value={ProjectSettingsEditorTabs.colors}>
                {t.project.editors.tabs.project.colors}
              </Tabs.Trigger>
              <Tabs.Trigger value={ProjectSettingsEditorTabs.stroke}>
                {t.project.editors.tabs.project.stroke}
              </Tabs.Trigger>
            </Tabs.List>
            <Tabs.Content value={ProjectSettingsEditorTabs.stitching} pb="4">
              <ProjectStitchingSection project={project} editable={editable} issues={issues} onChange={onChange} />
            </Tabs.Content>
            <Tabs.Content value={ProjectSettingsEditorTabs.colors} pb="4">
              <ProjectColorsEditor project={project} editable={editable} issues={issues} onChange={onChange} />
            </Tabs.Content>
            <Tabs.Content value={ProjectSettingsEditorTabs.stroke} pb="4">
              <ProjectStrokeEditor project={project} editable={editable} issues={issues} onChange={onChange} />
            </Tabs.Content>
          </Tabs.Root>
        </Popover.Content>
      </Popover.Positioner>
    </Portal>
  )
}
