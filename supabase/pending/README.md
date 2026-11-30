# Organization display-name correction (not applied)

`mettler-toledo-name.sql` is staged here, outside the auto-managed migration directory, because live data changes have not been authorized. Submit it through the database migration tool in the separately approved live-data step. Do not manually edit the live record or create a replacement organization.

The update changes only `name`, only for UUID `a1ba8e0a-71f0-411d-8b67-a3b5cf3e52d1`, and only while the exact typo remains. It is safe to repeat and leaves any later legitimate rename intact. Existing database update timestamps may advance.

The existing `organizations` UPDATE policy enforces `is_org_admin(id)` for both existing and resulting rows; the function checks owner/admin membership in the target organization. No new permission policy is required for self-service renaming.

## Verification

- Read-only connected-database inspection confirmed the typo, slug `mt-swdc-ch`, one membership, two orders, one billing profile, one credit lot and 3,000 remaining minutes. No live write was performed.
- Run `supabase/tests/organization-renaming/verify.sql` in a disposable local PostgreSQL database named `elsa_org_rename_test` with `psql -v ON_ERROR_STOP=1 -f ...`. It creates fixtures and replays the current owner/admin function and UPDATE policy. Never run the fixture test against the connected project.
- Run `bunx vitest run src/lib/organizationName.test.ts src/pages/dashboard/org/OrgSettings.test.tsx --maxWorkers=2` for shared name validation, save/error behavior, refresh and reload checks. These UI tests use a controlled service fixture, not live customer writes.
- Verification completed: 32 targeted UI/auth/navigation tests passed, and the isolated PostgreSQL assertions passed. A browser check of the actual settings page used intercepted service requests backed by that disposable database: owner save/trim, switcher refresh, reload persistence, blank rejection, and member denial (including a direct request) all passed with no runtime errors; the mobile read-only page had no horizontal overflow. This is isolated end-to-end evidence, not verification against live customer data.
- A final read-only connected-database query confirmed the typo and original UUID, slug, membership/order/billing/credit counts and 3,000 remaining minutes are still unchanged.

## Separate live step

Apply the staged correction through the approved database workflow, publish the saved UI changes, then verify the authorized rename flow and target record on the deployed site. The connected database was left unchanged during preparation.