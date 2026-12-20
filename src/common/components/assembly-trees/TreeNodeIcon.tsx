import { Box, Icon } from '@chakra-ui/react'
import type { FC } from 'react'
import type { IconType } from 'react-icons'
import { isDefined } from '../../utils/isDefined'

type TreeNodeIconProps = {
  icon: IconType
  badge?: IconType
}

export const TreeNodeIcon: FC<TreeNodeIconProps> = ({ icon, badge }) => (
  <Box display="inline-flex" flexShrink="0" position="relative" verticalAlign="middle">
    <Icon as={icon} size="sm" />
    {isDefined(badge) && <Icon as={badge} position="absolute" bottom="-0.5" right="-1" boxSize="50%" />}
  </Box>
)
