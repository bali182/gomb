import { HStack, Stack, type BoxProps } from '@chakra-ui/react'
import type { PropsWithChildren, ReactNode } from 'react'

import type { SeveritySchema } from '../../schemas/issues'
import { isDefined } from '../../utils/isDefined'
import { ArrowBox, type ArrowPosition } from '../common/ArrowBox'
import { TooltipIcon } from '../common/TooltipIcon'

type ProjectSettingCardFrameProps = BoxProps & {
  arrowPosition: ArrowPosition
}

type ProjectSettingCardContentProps = PropsWithChildren<{
  heading: ReactNode
  tooltip: string | undefined
  severity: SeveritySchema
}>

type ProjectSettingCardProps = ProjectSettingCardFrameProps & ProjectSettingCardContentProps

const Frame = (props: ProjectSettingCardFrameProps) => (
  <ArrowBox borderWidth="1px" boxShadow="sm" minW="0" p="1.5" {...props} />
)

const Content = ({ heading, tooltip, severity, children }: ProjectSettingCardContentProps) => (
  <Stack gap="1.5" minW="0">
    <HStack gap="1" minW="0">
      {heading}
      {isDefined(tooltip) && <TooltipIcon content={tooltip} severity={severity} />}
    </HStack>
    {children}
  </Stack>
)

const Card = ({ heading, tooltip, severity, children, ...props }: ProjectSettingCardProps) => (
  <Frame {...props}>
    <Content heading={heading} tooltip={tooltip} severity={severity}>
      {children}
    </Content>
  </Frame>
)

export const ProjectSettingCard = {
  Card,
  Frame,
  Content,
}
