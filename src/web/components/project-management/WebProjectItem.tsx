import { Box, Button } from '@chakra-ui/react'
import type { FC } from 'react'
import { PiArrowsClockwise, PiWalletDuotone } from 'react-icons/pi'
import { Tooltip } from '../../../common/components/common/Tooltip'
import { ProjectItem } from '../../../common/components/project-management/ProjectItem'
import type { RecentProjectItemProps } from '../../../common/components/project-management/RecentProjects'
import { useTranslation } from '../../../common/hooks/useTranslation'
import { useWebProjectMigration } from '../../hooks/useWebProjectMigration'
import { ProjectActionsMenu } from '../ProjectActionsMenu'

export const WebProjectItem: FC<RecentProjectItemProps> = ({ project }) => {
  const { migration, needsMigration, isNewerVersion, migrateProject } = useWebProjectMigration({
    projectId: project.id,
    $version: project.$version,
  })
  const { t } = useTranslation()
  const isMigrating = migration.type === 'loading'

  return (
    <ProjectItem
      item={project}
      title={project.label}
      subtitle={project.formattedLastOpenedAt}
      icon={<PiWalletDuotone size={18} />}
      link={project.link}
      disabled={needsMigration}
      actions={
        <>
          {needsMigration && (
            <Tooltip content={t.projects.recents.newerProjectVersion} disabled={!isNewerVersion}>
              <Box as="span">
                <Button
                  size="2xs"
                  onClick={migrateProject}
                  disabled={isNewerVersion || isMigrating}
                  loading={isMigrating}
                  variant="surface"
                >
                  <PiArrowsClockwise /> {t.projects.buttons.migrateProject}
                </Button>
              </Box>
            </Tooltip>
          )}
          <ProjectActionsMenu projectId={project.id} size="2xs" />
        </>
      }
    />
  )
}
