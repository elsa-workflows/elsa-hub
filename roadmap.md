# Pricing visibility

# Community Radar adoption programme

- [x] Extend Radar with organization-managed private stories, separate opt-ins, editing and withdrawal.
- [x] Add safe reviewed public profiles, filters, and maintainer-mediated reference requests to existing Radar moderation.
- [x] Stage database setup without applying it to production; verify privacy/permissions and preview flows in isolation.
- [ ] Enable persistent connected-preview submissions: requires separately authorized database setup or a dedicated preview database (shared production database was intentionally not modified).

# Organization renaming

- [x] Prepare and locally verify the guarded organization name correction without applying it to the connected database.
- [x] Add owner/admin renaming with shared creation validation and refreshed organization names.
- [x] Verify permissions, persistence, switcher refresh, and related-record preservation; save without publishing.
- [x] Apply the Mettler Toledo correction to live data.
- [x] Let platform admins rename any organization from Admin → Organizations (audited).

# Elsa 4 briefing

- [x] Add the verified architecture overview, execution models, and prominent Foundation field guide link.
- [x] Keep the page and prerendered overview aligned; verify desktop/mobile and save without publishing.

- [x] Move bundles and Retained Advisory below the provider introduction, with a pricing anchor.
- [x] Add provider pricing cues and update Elsa+ overview, navigation, and footer.
- [x] Verify public navigation and pricing across desktop and mobile; save without publishing.

# Runtime quickstart

- [x] Add a copyable Community quickstart with image and command-format selection.
- [x] Lead the Runtime page with evaluation, then image details and subscription information.
- [x] Verify quickstart controls on desktop and mobile; save without publishing (container execution unavailable in this sandbox).

# Selected security fixes

- [x] Bind work notifications to recorded work and verified recipients.
- [x] Lock workspace file references and authorize storage reads in both summarizers.
- [x] Block anonymous paid Runtime Builder generation using server-validated sign-in.
- [ ] Finalize download eligibility after the user's choice: all signed-in users, Runtime subscribers, or explicitly approved users.
- [x] Test notification/file fixes and unauthorized live requests; signed-in live verification is unavailable for this external Supabase project.
- [x] Save changes and update the two completed findings without publishing the website; leave the bundle finding active pending the eligibility choice.