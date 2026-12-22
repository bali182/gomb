import { HStack, Stack, type BoxProps } from '@chakra-ui/react'
import type { ReactNode } from 'react'

import type { SeveritySchema } from '../../schemas/issues'
import { isDefined } from '../../utils/isDefined'
import { ArrowBox, type ArrowPosition } from '../common/ArrowBox'
import { TooltipIcon } from '../common/TooltipIcon'

type ProjectSettingCardProps = BoxProps & {
  arrowPosition: ArrowPosition
  heading: ReactNode
  tooltip: string | undefined
  severity: SeveritySchema
}

export const ProjectSettingCard = ({ heading, tooltip, severity, children, ...props }: ProjectSettingCardProps) => (
  <ArrowBox borderWidth="1px" boxShadow="sm" minW="0" p="1.5" {...props}>
    <Stack gap="1.5" minW="0">
      <HStack gap="1" minW="0">
        {heading}
        {isDefined(tooltip) && <TooltipIcon content={tooltip} severity={severity} />}
      </HStack>
      {children}
    </Stack>
  </ArrowBox>
)
