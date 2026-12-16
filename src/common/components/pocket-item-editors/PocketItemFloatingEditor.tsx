import { Icon } from '@chakra-ui/react'
import { useLayoutEffect, useState, type FC } from 'react'
import { useDrawAreaContext } from '../../contexts/DrawAreaContext'
import { useEditableModelsContext } from '../../contexts/EditableModelsContext'
import { pocketItemColors } from '../../data/colors'
import { usePocketItemEditorReference } from '../../hooks/usePocketItemEditorReference'
import { useProject } from '../../hooks/useProject'
import type { PocketItemSchema } from '../../schemas/pocketItem'
import { floatingEditorAnchors, type FloatingEditorAnchor } from '../../utils/floatingEditorAnchorUtils'
import { getModelIconByType } from '../../utils/getModelIcon'
import { isDefined } from '../../utils/isDefined'
import { PocketItemActionsMenu } from '../action-menus/PocketItemActionsMenu'
import { FloatingEditor } from '../common/FloatingEditor'
import { IdentityFloatingEditorHeader } from '../common/IdentityFloatingEditorHeader'
import { ModelColorInput } from '../common/ModelColorInput'
import { PocketItemEditor } from './PocketItemEditor'

type PocketItemFloatingEditorProps = {
  onClose: () => void
}

export const PocketItemFloatingEditor: FC<PocketItemFloatingEditorProps> = ({ onClose }) => {
  const { project } = useProject()
  const { isShowingPocketItems } = useDrawAreaContext()
  const { selectedModelId, editableModels, validationIssues, setModel } = useEditableModelsContext<PocketItemSchema>()
  const { pocket } = usePocketItemEditorReference(selectedModelId)
  const [anchorElement, setAnchorElement] = useState<FloatingEditorAnchor | undefined>(undefined)
  const PocketItemIcon = getModelIconByType('pocket-item')

  useLayoutEffect(() => {
    // The visibility change can mount or remove the SVG path in the same commit.
    const occurrence =
      isShowingPocketItems && isDefined(pocket)
        ? floatingEditorAnchors.pocketItemOccurrence(selectedModelId, pocket.id)
        : undefined
    const nextAnchor = occurrence ?? floatingEditorAnchors.pocketItem(selectedModelId)
    if (nextAnchor?.contextElement !== anchorElement?.contextElement) {
      setAnchorElement(nextAnchor)
    }
  }, [anchorElement?.contextElement, isShowingPocketItems, pocket, selectedModelId])

  if (!isDefined(anchorElement)) {
    return null
  }

  return (
    <FloatingEditor
      anchorElement={anchorElement}
      onClose={onClose}
      positioning={anchorElement.contextElement instanceof SVGElement ? 'to-svg' : 'to-tree'}
    >
      <IdentityFloatingEditorHeader<PocketItemSchema>
        editable={editableModels[selectedModelId]}
        icon={<Icon as={PocketItemIcon} size="sm" />}
        issues={validationIssues[selectedModelId]}
        menu={<PocketItemActionsMenu itemId={selectedModelId} onDelete={onClose} />}
        onChange={setModel[selectedModelId]}
        rightAddon={
          <ModelColorInput
            modelId={selectedModelId}
            palette={pocketItemColors}
            defaultColor={project.colorSettings.pocketItemColor}
          />
        }
      />
      <PocketItemEditor />
    </FloatingEditor>
  )
}
