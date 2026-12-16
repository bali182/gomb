import type { ReactElement, ReactNode } from 'react'
import { leatherColors } from '../../data/colors'
import { useProject } from '../../hooks/useProject'
import type { BaseComponentSchema, ComponentSchema } from '../../schemas/components'
import type { EditableSchema } from '../../schemas/editable'
import type { IssuesSchema } from '../../schemas/issues'
import { IdentityFloatingEditorHeader } from '../common/IdentityFloatingEditorHeader'
import { ModelColorInput } from '../common/ModelColorInput'

type ComponentFloatingEditorHeaderProps<T extends ComponentSchema & BaseComponentSchema> = {
  editable: EditableSchema<T>
  icon: ReactNode
  issues: IssuesSchema<T>
  menu: ReactElement
  onChange: (updated: EditableSchema<T>) => void
}

export const ComponentFloatingEditorHeader = <T extends ComponentSchema & BaseComponentSchema>({
  editable,
  icon,
  issues,
  menu,
  onChange,
}: ComponentFloatingEditorHeaderProps<T>) => {
  const { project } = useProject()

  return (
    <IdentityFloatingEditorHeader
      editable={editable}
      icon={icon}
      issues={issues}
      menu={menu}
      onChange={onChange}
      rightAddon={
        <ModelColorInput
          modelId={editable.id}
          palette={leatherColors}
          defaultColor={project.colorSettings.leatherColor}
        />
      }
    />
  )
}
