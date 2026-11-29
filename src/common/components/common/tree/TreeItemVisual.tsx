import { Box, Text, type TextProps } from '@chakra-ui/react'
import type { FC, ReactNode } from 'react'
import { isDefined } from '../../../utils/isDefined'

type TreeItemVisualProps = {
  icon: ReactNode
  iconBadge?: ReactNode
  trigger?: ReactNode
  label: ReactNode
  leading: ReactNode
  trailing: ReactNode
  isPositioned: boolean
}

export const TreeItemVisual: FC<TreeItemVisualProps> = ({
  icon,
  iconBadge,
  trigger,
  label,
  leading,
  trailing,
  isPositioned,
}) => (
  <Box
    alignItems="center"
    display="flex"
    flex="1"
    gap="2"
    height="100%"
    minW="0"
    position={isPositioned ? 'relative' : undefined}
    py="0"
    zIndex={isPositioned ? '1' : undefined}
  >
    {trigger}
    {leading}
    <Box display="inline-flex" flexShrink="0" position="relative">
      {icon}
      {isDefined(iconBadge) && (
        <Box display="flex" position="absolute" bottom="-0.5" right="-1" boxSize="50%">
          {iconBadge}
        </Box>
      )}
    </Box>
    {label}
    <Box flexShrink="0">{trailing}</Box>
  </Box>
)

export const TreeItemLabel: FC<TextProps> = (props) => <Text {...props} flex="1" minW="0" truncate />
