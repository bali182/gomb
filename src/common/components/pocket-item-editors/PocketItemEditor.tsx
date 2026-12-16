import type { FC } from 'react'
import { useEditableModelsContext } from '../../contexts/EditableModelsContext'
import type { PocketItemSchema } from '../../schemas/pocketItem'
import { SectionGroup } from '../common/SectionGroup'
import { CornerRadiusSection } from '../component-editors/sections/CornerRadiusSection'
import { SizeSection } from '../component-editors/sections/SizeSection'

export const PocketItemEditor: FC = () => {
  const { selectedModelId, editableModels, validationIssues, setModel } = useEditableModelsContext<PocketItemSchema>()
  const editable = editableModels[selectedModelId]
  const issues = validationIssues[selectedModelId]
  const onChange = setModel[selectedModelId]

  return (
    <SectionGroup.Root>
      <SizeSection<PocketItemSchema>
        modelId={selectedModelId}
        editable={editable}
        issues={issues}
        onChange={onChange}
      />
      <CornerRadiusSection<PocketItemSchema>
        modelId={selectedModelId}
        editable={editable}
        issues={issues}
        onChange={onChange}
      />
    </SectionGroup.Root>
  )
}
