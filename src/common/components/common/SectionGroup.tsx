import { Box, chakra, Grid, Spacer, Text, type JsxStyleProps } from '@chakra-ui/react'
import type { FC, ReactNode } from 'react'

import type { IssueSchema } from '../../schemas/issues'
import { isDefined } from '../../utils/isDefined'
import { IssueDisplay } from './IssueDisplay'
import { TooltipIcon } from './TooltipIcon'

type SpacingProps = Pick<
  JsxStyleProps,
  'p' | 'px' | 'py' | 'pt' | 'pr' | 'pb' | 'pl' | 'm' | 'mx' | 'my' | 'mt' | 'mr' | 'mb' | 'ml'
>

type SectionGroupRootProps = SpacingProps & {
  children: ReactNode
  spaced?: boolean
}

type SectionGroupSectionProps = SpacingProps & {
  children: ReactNode
}

type SectionGroupContentGroupProps = SpacingProps & {
  children: ReactNode
}

type SectionGroupSectionHeaderProps = SpacingProps & {
  children: ReactNode
  rightAddon?: ReactNode
  leftAddon?: ReactNode
}

type SectionGroupSectionRowTitleProps = SpacingProps & {
  children?: ReactNode
  tooltip?: string
}

type SectionGroupSectionRowEditorProps = SpacingProps & {
  children: ReactNode
  issue?: IssueSchema | readonly IssueSchema[] | undefined
}

type SectionGroupSectionFullWidthContentProps = SpacingProps & {
  children: ReactNode
  issue?: IssueSchema | readonly IssueSchema[] | undefined
}

const SectionGroupRoot: FC<SectionGroupRootProps> = ({ children, spaced = true, ...spacing }) => {
  return (
    <Grid
      flex="1"
      gridTemplateColumns="max-content minmax(0, 1fr)"
      minH="0"
      overflowY="auto"
      pb="3"
      rowGap={spaced ? '3' : '0'}
      {...spacing}
    >
      {children}
    </Grid>
  )
}

const SectionGroupSection: FC<SectionGroupSectionProps> = ({ children, ...spacing }) => {
  return (
    <Grid columnGap="4" gridColumn="1 / -1" gridTemplateColumns="subgrid" rowGap="3" {...spacing}>
      {children}
    </Grid>
  )
}

const SectionGroupContentGroup: FC<SectionGroupContentGroupProps> = ({ children, ...spacing }) => {
  return (
    <Box display="flex" flexDirection="column" gridColumn="1 / -1" minWidth="0" {...spacing}>
      {children}
    </Box>
  )
}

const SectionGroupSectionHeader: FC<SectionGroupSectionHeaderProps> = ({
  children,
  rightAddon,
  leftAddon,
  ...spacing
}) => {
  return (
    <Box
      bg="bg.muted"
      gridColumn="1 / -1"
      m="0"
      px="4"
      py="1"
      height="8"
      display="flex"
      flexDirection="row"
      alignItems="center"
      {...spacing}
    >
      <Text color="fg.muted" fontWeight="bold" textStyle="sm" mr="2">
        {children}
      </Text>
      {leftAddon}
      <Spacer />
      {rightAddon}
    </Box>
  )
}

const SectionGroupSectionRowTitle: FC<SectionGroupSectionRowTitleProps> = ({ children, tooltip, ...spacing }) => {
  return (
    <Text
      alignItems="center"
      alignSelf="center"
      color="fg.muted"
      display="flex"
      gap="1"
      pl="4"
      textStyle="sm"
      {...spacing}
    >
      <span>{children}</span>
      {isDefined(tooltip) && <TooltipIcon content={tooltip} severity="info" />}
    </Text>
  )
}

const SectionGroupSectionRowEditor: FC<SectionGroupSectionRowEditorProps> = ({ children, issue, ...spacing }) => {
  const hasIssue = isDefined(issue) && (!Array.isArray(issue) || issue.length > 0)

  return (
    <>
      <chakra.div minWidth="0" pr="4" {...spacing}>
        {children}
      </chakra.div>
      {hasIssue && (
        <chakra.div gridColumn="1 / -1" minWidth="0" px="4" mt="-1.5">
          <IssueDisplay issue={issue} />
        </chakra.div>
      )}
    </>
  )
}

const SectionGroupSectionFullWidthContent: FC<SectionGroupSectionFullWidthContentProps> = ({
  children,
  issue,
  ...spacing
}) => {
  return (
    <chakra.div gridColumn="1 / -1" minWidth="0" px="4" {...spacing}>
      {children}
      <IssueDisplay issue={issue} />
    </chakra.div>
  )
}

export const SectionGroup = {
  Root: SectionGroupRoot,
  Section: SectionGroupSection,
  ContentGroup: SectionGroupContentGroup,
  SectionFullWidthContent: SectionGroupSectionFullWidthContent,
  SectionHeader: SectionGroupSectionHeader,
  SectionRowTitle: SectionGroupSectionRowTitle,
  SectionRowEditor: SectionGroupSectionRowEditor,
}
