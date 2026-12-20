import { Icon } from '@chakra-ui/react'
import type { FC } from 'react'
import { useEditableModelsContext } from '../../contexts/EditableModelsContext'
import { usePocketItemTemplates } from '../../contexts/PocketItemTemplatesContext'
import { pocketItemColors } from '../../data/colors'
import { useProject } from '../../hooks/useProject'
import type { PocketItemSchema } from '../../schemas/pocketItem'
import { getPocketItemIcon } from '../../utils/getPocketItemIcon'
import { PocketItemActionsMenu } from '../action-menus/PocketItemActionsMenu'
import { FloatingEditor } from '../common/FloatingEditor'
import { IdentityFloatingEditorHeader } from '../common/IdentityFloatingEditorHeader'
import { ModelColorInput } from '../common/ModelColorInput'
import { PocketItemEditor } from './PocketItemEditor'

type PocketItemFloatingEditorProps = {
  anchorElement: Element
  onClose: () => void
}

export const PocketItemFloatingEditor: FC<PocketItemFloatingEditorProps> = ({ anchorElement, onClose }) => {
  const { project } = useProject()
  const { selectedModelId, models, editableModels, validationIssues, setModel } =
    useEditableModelsContext<PocketItemSchema>()
  const { inferPocketItemType } = usePocketItemTemplates()
  const PocketItemIcon = getPocketItemIcon(inferPocketItemType(models[selectedModelId]))

  return (
    <FloatingEditor anchorElement={anchorElement} onClose={onClose} positioning="to-tree">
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
