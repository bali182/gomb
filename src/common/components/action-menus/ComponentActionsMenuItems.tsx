import { Menu } from '@chakra-ui/react'
import { useCallback, useMemo, type FC } from 'react'
import { PiImage } from 'react-icons/pi'
import { useTranslation } from '../../hooks/useTranslation'
import type { ComponentSchema } from '../../schemas/components'
import type { StitchLineSchema } from '../../schemas/stitching'
import { getModelIconByType } from '../../utils/getModelIconByType'
import { EditorActionMenuItem } from '../common/EditorActionMenuItem'

type AddComponentMenuItemProps = {
  type: ComponentSchema['type']
  disabled?: boolean
  onSelect: (type: ComponentSchema['type']) => void
}

type AddComponentStitchLineMenuItemProps = {
  type: StitchLineSchema['type']
  disabled?: boolean
  onSelect: (type: StitchLineSchema['type']) => void
}

type ComponentMenuItemProps = {
  disabled?: boolean
  onSelect: () => void
}

type ExportComponentPngMenuItemProps = {
  disabled?: boolean
  onSelect: () => Promise<void>
}

export const AddComponentMenuItem: FC<AddComponentMenuItemProps> = ({ type, disabled, onSelect }) => {
  const { t } = useTranslation()
  const Icon = getModelIconByType(type)
  const labels = useMemo<Record<ComponentSchema['type'], string>>(
    () => ({
      'front-pocket': t.project.editors.actions.components.addFrontPocket,
      't-pocket': t.project.editors.actions.components.addTPocket,
      panel: t.project.editors.actions.components.addPanel,
      guide: t.project.editors.actions.components.addGuide,
      'root-panel-face': t.defaultNames['root-panel-face'],
      'root-panel': t.project.editors.actions.components.addRootPanel,
      'pocket-cluster': t.project.editors.actions.components.addPocketCluster,
    }),
    [t],
  )
  return (
    <EditorActionMenuItem value={type} disabled={disabled} onSelect={() => onSelect(type)}>
      <Icon />
      <Menu.ItemText>{labels[type]}</Menu.ItemText>
    </EditorActionMenuItem>
  )
}

export const AddHoleMenuItem: FC<ComponentMenuItemProps> = ({ disabled, onSelect }) => {
  const { t } = useTranslation()
  const Icon = getModelIconByType('hole')
  return (
    <EditorActionMenuItem value="hole" disabled={disabled} onSelect={onSelect}>
      <Icon />
      <Menu.ItemText>{t.project.editors.actions.components.addHole}</Menu.ItemText>
    </EditorActionMenuItem>
  )
}

export const AddComponentStitchLineMenuItem: FC<AddComponentStitchLineMenuItemProps> = ({
  type,
  disabled,
  onSelect,
}) => {
  const { t } = useTranslation()
  const Icon = getModelIconByType(type)

  const handleSelect = useCallback((): void => {
    onSelect(type)
  }, [onSelect, type])

  return (
    <EditorActionMenuItem value={type} disabled={disabled} onSelect={handleSelect}>
      <Icon />
      <Menu.ItemText>
        {type === 't-pocket-stitch-line'
          ? t.project.editors.actions.components.addPocketStitching
          : t.project.editors.actions.components.addStitching}
      </Menu.ItemText>
    </EditorActionMenuItem>
  )
}

export const ExportComponentPngMenuItem: FC<ExportComponentPngMenuItemProps> = ({ disabled, onSelect }) => {
  const { t } = useTranslation()
  return (
    <Menu.Item value="export-png" disabled={disabled} onSelect={onSelect}>
      <PiImage />
      <Menu.ItemText>{t.project.editors.actions.components.exportToPng}</Menu.ItemText>
    </Menu.Item>
  )
}
