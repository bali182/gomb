# Persisted data migrations

Read this before changing the persisted project or global-settings model.

## Files

- `../schemas/migration.ts`: `MigrationSchema<Context>` and the two context types.
- `project/` and `globalSettings/`: migration steps and their explicit `migrations.ts` registries.
- `getCurrentMigrationVersion.ts`: reads the last registry entry's `$version`.
- `migrateVersionedObject.ts`: shared harness; clones the input once and passes the working copy and context through the pending steps.
- `migrateProject.ts` and `migrateGlobalSettings.ts`: entry points; run the harness and final typia assert-prune.
- `../utils/createProject.ts` and `../utils/createDefaultGlobalSettings.ts`: create data with the current version from the respective registry.

## Versions

Each registry has an independent, consecutive `$version` sequence starting at 1. Its last entry defines the current version. Missing `$version` or numeric 0 starts at the first step; other values must match a registered version.

## Changing a persisted model

1. Read the relevant registry and previous migrations to establish the exact input state.
2. Every persisted model change requires a new migration and a `$version` increment, including new union alternatives and optional fields. If existing data needs no transformation, the migration only sets `$version` to its target version.
3. Use a `v` prefix, zero-padded target version, underscore, and camelCase description for both the file and exported migration, for example `v002_addSubprojectType.ts` exporting `v002_addSubprojectType`.
4. Export a `MigrationSchema<Context>` with `$version` and the method signature `migrate(input: Record<string, unknown>, context: Context): void`. Add the doc comment described below directly above the export.
5. Implement the entire transition from the preceding version. Preserve existing user values unless the change explicitly transforms them. Initialize new fields with the historical values required by this transition.
6. Set `input.$version` to the migration's target version after the transformation succeeds.
7. Append the migration to the relevant registry and update the current model and creation defaults together.
8. Add or update Vitest coverage for the transition, preservation of existing data, and dependent later transitions.

A migration must produce the state required by the next migration.

## Writing a migration

- Do NOT use current model types in migrations.
- Do NOT define intermediate types for migrations - for migrations we assume unknown data structure.
- Mutate the supplied working copy. Check the fields needed for the transition with `isRecord`, `Array.isArray`, and `typeof`. Keep historical input independent of current model types and factories.
- For nested targets, use `jsonpathly` with `returnArray: true` and filter results with `isRecord`. Mutate the returned references; select the parent when replacing or removing a child.
- Keep historical paths and values in the migration. Project context provides `t`; global-settings context provides `defaults`. Extend the relevant context object when more caller-supplied data is needed.
- Throw if the transition cannot be completed. The harness leaves the original input untouched.

## Documenting a migration

Every exported migration must have an English `/** ... */` doc comment directly above it, with the following structure:

1. **Title:** briefly state the purpose of the change. Do not repeat the version numbers already present in the migration.
2. **Schema changes:** list the changes using the historical type and field names, such as `RecentProjectSchema.$version`. Include types for new fields and both types when a field's type changes. Prefer a list over full type declarations; use before/after type snippets only for complex structural changes that a list cannot explain clearly. Include changes that require no data transformation, such as adding a union alternative.
3. **Data changes (optional):** explain non-obvious decisions that cannot be documented clearly through the migration code itself. Do not paraphrase the function body or describe UI behavior. Omit this section when there is nothing to explain; do not add an empty section or a "no changes" statement.

### Schema change examples

These are illustrative entries, not a record of actual migrations:

- Added type `RoundedPocketOpeningSchema`.
- Added alternative `RoundedPocketOpeningSchema` to `PocketOpeningSchema`.
- Added optional field `RecentProjectSchema.$version` (`number`).
- Added required field `PanelSchema.materialId` (`string`).
- Removed field `PanelSchema.legacyWidth`.
- Removed type `LegacyPocketOpeningSchema`.
- Removed alternative `LegacyPocketOpeningSchema` from `PocketOpeningSchema`.
- Renamed field `PanelSchema.width` to `PanelSchema.finishedWidth`.
- Renamed type `LegacyPanelSchema` to `PanelSchema`.
- Changed `PanelSchema.width` from `string` to `number`.
- Made `PanelSchema.materialId` optional.
- Made `PanelSchema.materialId` required.

### Doc comment examples

A schema change without additional migration notes:

```ts
/**
 * Store project versions in recent entries.
 *
 * Schema changes:
 * - Added optional field `RecentProjectSchema.$version` (`number`).
 */
```

An illustrative change with a decision worth explaining:

```ts
/**
 * Store stitch spacing explicitly.
 *
 * Schema changes:
 * - Added required field `StitchingSettingsSchema.holeSpacing` (`number`).
 *
 * Data changes:
 * - Existing projects retain the historical spacing instead of adopting the
 *   new-project default, so their geometry remains unchanged.
 */
```

## Tests and checks

- Use fixed historical inputs and expected outputs for migration tests.
- Cover the transformed fields, preserved values, and resulting `$version`.
- Do NOT use current model types or intermediate makeshift types in these tests either.
- Harness tests cover input preservation on success and failure, execution order, and context forwarding. Use fixed local migration lists rather than production registries.
