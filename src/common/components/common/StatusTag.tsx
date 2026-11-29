import { Icon, Tag } from '@chakra-ui/react'
import type { FC, ReactNode } from 'react'
import type { IconType } from 'react-icons'
import { Tooltip } from './Tooltip'

export type StatusTagProps = {
  label: string
  colorPalette: 'blue' | 'green' | 'red' | 'orange'
  icon: IconType
  tooltip: ReactNode
}

export const StatusTag: FC<StatusTagProps> = ({ label, colorPalette, icon, tooltip }) => (
  <Tooltip content={tooltip}>
    <Tag.Root as="span" colorPalette={colorPalette} size="sm" minW="0" maxW="full" flexShrink="1" cursor="inherit">
      <Tag.StartElement display="flex" alignItems="center" justifyContent="center" flexShrink="0">
        <Icon as={icon} display="block" boxSize="full" />
      </Tag.StartElement>
      <Tag.Label truncate>{label}</Tag.Label>
    </Tag.Root>
  </Tooltip>
)
