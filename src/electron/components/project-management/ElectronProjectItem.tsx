import { Box, Button, IconButton } from '@chakra-ui/react'
import { useCallback, type FC } from 'react'
import { PiArrowsClockwise, PiWalletDuotone, PiX } from 'react-icons/pi'
import { Tooltip } from '../../../common/components/common/Tooltip'
import { ProjectItem } from '../../../common/components/project-management/ProjectItem'
import type { RecentProjectItemProps } from '../../../common/components/project-management/RecentProjects'
import { useRecentProjectOperations } from '../../../common/hooks/useRecentProjectOperations'
import { useTranslation } from '../../../common/hooks/useTranslation'
import { useElectronProjectMigration } from '../../hooks/useElectronProjectMigration'

export const ElectronProjectItem: FC<RecentProjectItemProps> = ({ project }) => {
  const { removeRecentProject } = useRecentProjectOperations()
  const { migration, needsMigration, isNewerVersion, migrateProject } = useElectronProjectMigration({
    filePath: project.id,
    $version: project.$version,
  })
  const { t } = useTranslation()
  const isMigrating = migration.type === 'loading'

  const handleRemove = useCallback((): void => {
    removeRecentProject(project.id)
  }, [project.id, removeRecentProject])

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
          <Tooltip content={t.projects.recents.remove}>
            <IconButton size="2xs" variant="ghost" onClick={handleRemove}>
              <PiX />
            </IconButton>
          </Tooltip>
        </>
      }
    />
  )
}
