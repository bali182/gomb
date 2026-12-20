import { Breadcrumb, Text, VStack } from '@chakra-ui/react'
import { Fragment, type FC } from 'react'
import { useTranslation } from '../../hooks/useTranslation'
import { isDefined } from '../../utils/isDefined'
import { Tooltip } from '../common/Tooltip'
import type { CloneModelPath } from './types'

type CloneRowDetailsProps = {
  modelPaths: readonly CloneModelPath[]
}

export const CloneRowDetails: FC<CloneRowDetailsProps> = ({ modelPaths }) => {
  const { t } = useTranslation()
  const [first] = modelPaths
  if (!isDefined(first) || first.path.length === 0) {
    return null
  }
  return (
    <Breadcrumb.Root size="sm" color="fg.muted" minW="0">
      <Breadcrumb.List flexWrap="wrap" gap="1" fontSize="2xs">
        {first.path.map((name, index) => (
          <Fragment key={`${index}:${name}`}>
            {index > 0 && <Breadcrumb.Separator />}
            <Breadcrumb.Item>
              <Text as="span" overflowWrap="anywhere">
                {name}
              </Text>
            </Breadcrumb.Item>
          </Fragment>
        ))}
        {modelPaths.length > 1 && (
          <Breadcrumb.Item whiteSpace="nowrap" ml="1" fontWeight="bold">
            <Tooltip
              content={
                <VStack align="stretch" gap="1">
                  {modelPaths.map((modelPath) => (
                    <Text key={modelPath.id}>{modelPath.path.join(' › ')}</Text>
                  ))}
                </VStack>
              }
            >
              <Text as="span">{t.dialogs.cloneComponent.remainingRelatedItems(modelPaths.length - 1)}</Text>
            </Tooltip>
          </Breadcrumb.Item>
        )}
      </Breadcrumb.List>
    </Breadcrumb.Root>
  )
}
