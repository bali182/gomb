import { useCallback, useMemo, useState, type FC, type PropsWithChildren, type ReactNode } from 'react'
import {
  EditorDialogsContext,
  type EditorDialogRequestSchema,
  type EditorDialogsContextValue,
} from '../contexts/EditorDialogsContext'
import { useOptionalSubProject } from '../hooks/useOptionalSubProject'
import { isDefined } from '../utils/isDefined'
import { narrowers } from '../utils/narrowers'
import { CloneComponentDialog } from './clone-component-dialog/CloneComponentDialog'
import { EditBindingsDialog } from './edit-bindings-dialog/EditBindingsDialog'

type EditorDialogState = {
  request: EditorDialogRequestSchema
  assemblyId: string
}

export const EditorDialogsProvider: FC<PropsWithChildren> = ({ children }) => {
  const { subProject } = useOptionalSubProject()
  const [dialog, setDialog] = useState<EditorDialogState | undefined>()

  // Reset during render so React rerenders this provider before rendering
  // a dialog belonging to the previously selected assembly.
  if (isDefined(dialog) && dialog.assemblyId !== subProject?.id) {
    setDialog(undefined)
  }

  const openDialog = useCallback(
    (request: EditorDialogRequestSchema): void => {
      if (isDefined(subProject) && narrowers.is.assembly(subProject)) {
        setDialog({ request, assemblyId: subProject.id })
      }
    },
    [subProject],
  )

  const handleOpenChange = useCallback((isOpen: boolean): void => {
    if (!isOpen) {
      setDialog(undefined)
    }
  }, [])

  const value = useMemo<EditorDialogsContextValue>(() => ({ openDialog }), [openDialog])

  const renderDialog = useCallback((): ReactNode => {
    if (!isDefined(dialog)) {
      return null
    }
    const { request } = dialog
    switch (request.type) {
      case 'edit-bindings':
        return (
          <EditBindingsDialog
            key={request.source.id}
            source={request.source}
            isOpen={true}
            onOpenChange={handleOpenChange}
          />
        )
      case 'clone-component':
        return (
          <CloneComponentDialog
            key={request.component.id}
            component={request.component}
            isOpen={true}
            onOpenChange={handleOpenChange}
          />
        )
    }
  }, [dialog, handleOpenChange])

  return (
    <EditorDialogsContext.Provider value={value}>
      {children}
      {renderDialog()}
    </EditorDialogsContext.Provider>
  )
}
