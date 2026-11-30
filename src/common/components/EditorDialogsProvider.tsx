import { useCallback, useMemo, useState, type FC, type PropsWithChildren, type ReactNode } from 'react'
import {
  EditorDialogsContext,
  type EditorDialogRequestSchema,
  type EditorDialogsContextValue,
} from '../contexts/EditorDialogsContext'
import { useOptionalSubProject } from '../hooks/useOptionalSubProject'
import { isDefined } from '../utils/isDefined'
import { CloneComponentDialog } from './clone-component-dialog/CloneComponentDialog'
import { EditBindingsDialog } from './edit-bindings-dialog/EditBindingsDialog'

export const EditorDialogsProvider: FC<PropsWithChildren> = ({ children }) => {
  const { subProject } = useOptionalSubProject()
  const [request, setRequest] = useState<EditorDialogRequestSchema | undefined>()

  // Reset during render so React rerenders this provider before rendering
  // a dialog belonging to the previously selected assembly.
  if (isDefined(request) && request.assembly.id !== subProject?.id) {
    setRequest(undefined)
  }

  const openDialog = useCallback((request: EditorDialogRequestSchema): void => {
    setRequest(request)
  }, [])

  const handleOpenChange = useCallback((isOpen: boolean): void => {
    if (!isOpen) {
      setRequest(undefined)
    }
  }, [])

  const value = useMemo<EditorDialogsContextValue>(() => ({ openDialog }), [openDialog])

  const renderDialog = useCallback((): ReactNode => {
    if (!isDefined(request)) {
      return null
    }
    switch (request.type) {
      case 'edit-bindings':
        return (
          <EditBindingsDialog
            source={request.source}
            assembly={request.assembly}
            isOpen={true}
            onOpenChange={handleOpenChange}
          />
        )
      case 'clone-component':
        return (
          <CloneComponentDialog
            component={request.component}
            assembly={request.assembly}
            isOpen={true}
            onOpenChange={handleOpenChange}
          />
        )
    }
  }, [request, handleOpenChange])

  return (
    <EditorDialogsContext.Provider value={value}>
      {children}
      {renderDialog()}
    </EditorDialogsContext.Provider>
  )
}
