import { Button } from '@chakra-ui/react'
import { useCallback, type FC, type ReactElement } from 'react'
import { PiPlus, PiWarningCircle } from 'react-icons/pi'
import { useEditorContext } from '../contexts/EditorContext'
import { PocketItemTemplatesProvider } from '../contexts/PocketItemTemplatesContext'
import { useOptionalSubProject } from '../hooks/useOptionalSubProject'
import { useProjectOperations } from '../hooks/useProjectOperations'
import { useTranslation } from '../hooks/useTranslation'
import type { ProjectReferenceSchema } from '../schemas/project'
import { isDefined } from '../utils/isDefined'
import { AssemblyEditorContent } from './AssemblyEditorContent'
import { CommonEmptyState } from './common/CommonEmptyState'
import { EditorMenu } from './editor-menu/EditorMenu'
import { EditorDialogsProvider } from './EditorDialogsProvider'
import { EditorFrame } from './EditorFrame'
import { EditorSubProjectTabs } from './EditorSubProjectTabs'
import { GlobalSettingsButton } from './GlobalSettingsButton'

type EditorContentProps = {
  menu: ReactElement
  projects: readonly ProjectReferenceSchema[]
  subProjectId: string | undefined
}

export const EditorContent: FC<EditorContentProps> = ({ menu, projects, subProjectId }) => {
  const { subProject } = useOptionalSubProject()
  if (!isDefined(subProject)) {
    return (
      <EditorDialogsProvider>
        <EditorFrame
          toolbar={
            <>
              <EditorMenu menu={menu} projects={projects} />
              <GlobalSettingsButton />
            </>
          }
          subProjectTabs={<EditorSubProjectTabs />}
          drawArea={isDefined(subProjectId) ? <MissingSubProjectState /> : <EmptyProjectState />}
        />
      </EditorDialogsProvider>
    )
  }

  switch (subProject.type) {
    case 'assembly':
      return (
        <PocketItemTemplatesProvider>
          <EditorDialogsProvider>
            <AssemblyEditorContent menu={menu} projects={projects} />
          </EditorDialogsProvider>
        </PocketItemTemplatesProvider>
      )
    //     case 'pattern':
    //       return (
    //         <EditorDialogsProvider>
    //           <PatternEditorContent menu={menu} projects={projects} />
    //         </EditorDialogsProvider>
    //       )
  }
}

const EmptyProjectState: FC = () => {
  const { t } = useTranslation()
  const { createAssembly } = useProjectOperations()
  const { navigateToSubProject, isComputing, setEditingInputId } = useEditorContext()

  const handleCreateAssembly = useCallback((): void => {
    setEditingInputId(undefined)
    const assembly = createAssembly()
    navigateToSubProject(assembly.id)
  }, [createAssembly, navigateToSubProject, setEditingInputId])

  return (
    <CommonEmptyState
      content={
        <Button disabled={isComputing} onClick={handleCreateAssembly} variant="solid">
          <PiPlus />
          {t.project.editors.actions.components.addRootPanel}
        </Button>
      }
      description={t.project.errors.noModules.description}
      icon={<PiWarningCircle />}
      title={t.project.errors.noModules.title}
    />
  )
}

const MissingSubProjectState: FC = () => {
  const { t } = useTranslation()

  return (
    <CommonEmptyState
      description={t.project.errors.moduleNotFound.description}
      icon={<PiWarningCircle />}
      title={t.project.errors.moduleNotFound.title}
    />
  )
}
