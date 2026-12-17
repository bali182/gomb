import type { FC } from 'react'
import { PiStarDuotone } from 'react-icons/pi'
import { useEditableModelsContext } from '../../contexts/EditableModelsContext'
import { useAssembly } from '../../hooks/useAssembly'
import { usePocketOpeningEditorReference } from '../../hooks/usePocketOpeningEditorReference'
import type { PocketOpeningSchema } from '../../schemas/pocketOpening'
import { floatingEditorAnchors } from '../../utils/floatingEditorAnchorUtils'
import { getModelIconByType } from '../../utils/getModelIcon'
import { isDefined } from '../../utils/isDefined'
import { PocketOpeningActionsMenu } from '../action-menus/PocketOpeningActionsMenu'
import { TreeNodeIcon } from '../assembly-trees/TreeNodeIcon'
import { FloatingEditor } from '../common/FloatingEditor'
import { IdentityFloatingEditorHeader } from '../common/IdentityFloatingEditorHeader'
import { PocketOpeningEditor } from './PocketOpeningEditor'

type PocketOpeningFloatingEditorProps = {
  onClose: () => void
}

export const PocketOpeningFloatingEditor: FC<PocketOpeningFloatingEditorProps> = ({ onClose }) => {
  const { assembly } = useAssembly()
  const { selectedModelId, models, editableModels, validationIssues, setModel } =
    useEditableModelsContext<PocketOpeningSchema>()

  const editedOpening = models[selectedModelId]
  const editableOpening = editableModels[selectedModelId]
  const issues = validationIssues[selectedModelId]
  const setOpening = setModel[selectedModelId]

  const { pocket: referencePocket } = usePocketOpeningEditorReference(selectedModelId)

  const pocketAnchor = isDefined(referencePocket)
    ? floatingEditorAnchors.component(referencePocket, assembly)
    : undefined

  const anchorElement = pocketAnchor ?? floatingEditorAnchors.pocketOpening(editedOpening)

  if (!isDefined(anchorElement)) {
    return null
  }

  return (
    <FloatingEditor
      anchorElement={anchorElement}
      onClose={onClose}
      positioning={isDefined(pocketAnchor) ? 'to-svg' : 'to-tree'}
    >
      <IdentityFloatingEditorHeader<PocketOpeningSchema>
        editable={editableOpening}
        icon={
          <TreeNodeIcon
            icon={getModelIconByType(editedOpening.type)}
            badge={assembly.defaultPocketOpening === editedOpening.id ? PiStarDuotone : undefined}
          />
        }
        issues={issues}
        menu={<PocketOpeningActionsMenu opening={editedOpening} size="xs" onDelete={onClose} />}
        onChange={setOpening}
      />
      <PocketOpeningEditor />
    </FloatingEditor>
  )
}
