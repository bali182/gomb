import { Button, Dialog, IconButton, Portal } from '@chakra-ui/react'
import { useCallback, useEffect, useId, useMemo, useRef, useState, type FC, type PropsWithChildren } from 'react'
import { PiX } from 'react-icons/pi'
import {
  ProjectLoadingContext,
  type ProjectLoadingContextValue,
  type ProjectLoadingDialogRequest,
} from '../contexts/ProjectLoadingContext'
import { useCommandBlocker } from '../hooks/useCommandBlocker'
import { useTranslation } from '../hooks/useTranslation'
import { portalRef } from '../portalRefs'
import type { ProjectReferenceSchema } from '../schemas/project'
import { isDefined } from '../utils/isDefined'

export const ProjectLoadingProvider: FC<PropsWithChildren> = ({ children }) => {
  const [request, setRequest] = useState<ProjectLoadingDialogRequest | undefined>()
  const requestRef = useRef<ProjectLoadingDialogRequest | undefined>(undefined)
  const { block, unblock } = useCommandBlocker()
  const id = useId()
  const { t } = useTranslation()

  const resolveRequest = useCallback((confirmed: boolean): void => {
    const pending = requestRef.current
    requestRef.current = undefined
    if (!isDefined(pending)) {
      return
    }
    switch (pending.type) {
      case 'confirm-migration':
        pending.resolve(confirmed)
        break
      case 'reject-newer-version':
        pending.resolve()
        break
    }
  }, [])

  const closeDialog = useCallback((): void => {
    resolveRequest(false)
    setRequest(undefined)
  }, [resolveRequest])

  const confirmMigration = useCallback(
    (project: ProjectReferenceSchema): Promise<boolean> => {
      resolveRequest(false)
      return new Promise((resolve) => {
        const next: ProjectLoadingDialogRequest = { type: 'confirm-migration', project, resolve }
        requestRef.current = next
        setRequest(next)
      })
    },
    [resolveRequest],
  )

  const rejectNewerVersion = useCallback(
    (project: ProjectReferenceSchema): Promise<void> => {
      resolveRequest(false)
      return new Promise((resolve) => {
        const next: ProjectLoadingDialogRequest = { type: 'reject-newer-version', project, resolve }
        requestRef.current = next
        setRequest(next)
      })
    },
    [resolveRequest],
  )

  useEffect(() => () => resolveRequest(false), [resolveRequest])

  useEffect(() => {
    if (!isDefined(request)) {
      return
    }
    block(id)
    return () => unblock(id)
  }, [block, id, request, unblock])

  const value = useMemo<ProjectLoadingContextValue>(
    () => ({ confirmMigration, rejectNewerVersion }),
    [confirmMigration, rejectNewerVersion],
  )

  const handleOpenChange = useCallback(
    (details: Dialog.OpenChangeDetails): void => {
      if (!details.open) {
        closeDialog()
      }
    },
    [closeDialog],
  )

  const handleConfirm = useCallback((): void => {
    resolveRequest(true)
    setRequest(undefined)
  }, [resolveRequest])

  return (
    <ProjectLoadingContext.Provider value={value}>
      {children}
      <Dialog.Root open={isDefined(request)} onOpenChange={handleOpenChange} placement="center">
        <Portal container={portalRef}>
          <Dialog.Backdrop />
          <Dialog.Positioner>
            <Dialog.Content>
              <Dialog.CloseTrigger asChild>
                <IconButton size="sm" variant="ghost">
                  <PiX />
                </IconButton>
              </Dialog.CloseTrigger>
              <Dialog.Header>
                <Dialog.Title>
                  {request?.type === 'confirm-migration'
                    ? t.dialogs.projectMigration.title
                    : t.dialogs.newerProjectVersion.title}
                </Dialog.Title>
              </Dialog.Header>
              <Dialog.Body>
                <Dialog.Description>
                  {request?.type === 'confirm-migration'
                    ? t.dialogs.projectMigration.description
                    : t.dialogs.newerProjectVersion.description}
                </Dialog.Description>
              </Dialog.Body>
              <Dialog.Footer>
                <Button variant="outline" onClick={closeDialog}>
                  {request?.type === 'confirm-migration'
                    ? t.dialogs.projectMigration.negativeAction
                    : t.dialogs.newerProjectVersion.positiveAction}
                </Button>
                {request?.type === 'confirm-migration' && (
                  <Button onClick={handleConfirm}>{t.dialogs.projectMigration.positiveAction}</Button>
                )}
              </Dialog.Footer>
            </Dialog.Content>
          </Dialog.Positioner>
        </Portal>
      </Dialog.Root>
    </ProjectLoadingContext.Provider>
  )
}
