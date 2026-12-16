import { EmptyState as ChakraEmptyState, EmptyStateRootProps } from '@chakra-ui/react'
import type { FC, ReactNode } from 'react'

type CommonEmptyStateProps = {
  icon: ReactNode
  title: ReactNode
  description: ReactNode
  content?: ReactNode
  size?: EmptyStateRootProps['size']
}

export const CommonEmptyState: FC<CommonEmptyStateProps> = ({ content, description, icon, title, size }) => {
  return (
    <ChakraEmptyState.Root alignItems="center" display="flex" height="100%" justifyContent="center" size={size}>
      <ChakraEmptyState.Content>
        <ChakraEmptyState.Indicator>{icon}</ChakraEmptyState.Indicator>
        <ChakraEmptyState.Title>{title}</ChakraEmptyState.Title>
        <ChakraEmptyState.Description textAlign="center">{description}</ChakraEmptyState.Description>
        {content}
      </ChakraEmptyState.Content>
    </ChakraEmptyState.Root>
  )
}
