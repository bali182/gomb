import type { FC } from 'react'
import { PiWarningCircle } from 'react-icons/pi'
import { useTranslation } from '../hooks/useTranslation'
import { CommonEmptyState } from './common/CommonEmptyState'
import { EditorMenu, type EditorMenuProps } from './editor-menu/EditorMenu'
import { EditorFrame } from './EditorFrame'
import { EditorSubProjectTabs } from './EditorSubProjectTabs'
import { GlobalSettingsButton } from './GlobalSettingsButton'

export const PatternEditorContent: FC<EditorMenuProps> = ({ menu, projects }) => {
  const { t } = useTranslation()
  return (
    <EditorFrame
      toolbar={
        <>
          <EditorMenu menu={menu} projects={projects} />
          <GlobalSettingsButton />
        </>
      }
      subProjectTabs={<EditorSubProjectTabs />}
      drawArea={
        <CommonEmptyState
          title="" // title={t.project.subProjectTypes.pattern}
          description={t.project.errors.patternNotSupported}
          icon={<PiWarningCircle />}
        />
      }
    />
  )
}
