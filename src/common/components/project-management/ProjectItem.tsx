import { Box, Grid, HStack, Listbox, Text } from '@chakra-ui/react'
import type { FC, ReactNode } from 'react'
import { Link } from 'react-router'
import type { RecentProjectVisualisationSchema } from '../../schemas/recentProject'
import { isDefined } from '../../utils/isDefined'

type ProjectItemProps = {
  item: RecentProjectVisualisationSchema
  title: ReactNode
  subtitle?: ReactNode
  icon: ReactNode
  actions?: ReactNode
  link: string
  disabled: boolean
}

export const ProjectItem: FC<ProjectItemProps> = ({ item, title, subtitle, icon, actions, link, disabled }) => {
  const listItem = (
    <Listbox.Item
      item={item}
      display="grid"
      gridTemplateColumns="subgrid"
      gridColumn="1 / -1"
      gridRow="1"
      alignSelf="stretch"
      flex="none"
      minWidth="0"
    >
      <HStack gridColumn="1" gap="3" minWidth="0">
        <Box flexShrink="0">{icon}</Box>
        <Listbox.ItemText minWidth="0" overflowWrap="anywhere">
          {title}
          {isDefined(subtitle) && (
            <Text color="fg.muted" fontSize="xs" mt="1">
              {subtitle}
            </Text>
          )}
        </Listbox.ItemText>
      </HStack>
    </Listbox.Item>
  )

  return (
    <Grid
      gridTemplateColumns={isDefined(actions) ? 'minmax(0, 1fr) auto' : 'minmax(0, 1fr)'}
      columnGap="2"
      alignItems="center"
      minWidth="0"
      isolation="isolate"
    >
      {disabled ? (
        listItem
      ) : (
        <Box
          asChild
          display="grid"
          gridTemplateColumns="subgrid"
          gridColumn="1 / -1"
          gridRow="1"
          alignSelf="stretch"
          minWidth="0"
        >
          <Link to={link}>{listItem}</Link>
        </Box>
      )}
      {isDefined(actions) && (
        <HStack gridColumn="2" gridRow="1" gap="2" paddingRight="2" zIndex="1">
          {actions}
        </HStack>
      )}
    </Grid>
  )
}
