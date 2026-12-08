import { expect, it, vi } from 'vitest'
import { getCurrentMigrationVersion } from './getCurrentMigrationVersion'

it('derives registry versions independently', () => {
  const projectMigrations = [
    { $version: 1, migrate: vi.fn() },
    { $version: 2, migrate: vi.fn() },
  ]
  const globalSettingsMigrations = [{ $version: 1, migrate: vi.fn() }]

  expect(getCurrentMigrationVersion(projectMigrations)).toBe(2)
  expect(getCurrentMigrationVersion(globalSettingsMigrations)).toBe(1)
})
