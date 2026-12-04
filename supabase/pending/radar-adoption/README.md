# Community Radar adoption programme (not deployed)

The connected Supabase project also serves production. Do not apply `setup.sql` until separately authorized: this request is preview-only. No database changes or publication are performed by this implementation.

Apply `setup.sql` through the Supabase migration workflow, not by manually editing live data. Publish the matching frontend only after setup. Existing location submissions and moderation remain; the public location read becomes a safe projection instead of exposing contact/verification fields. Existing locations are not converted into programme consent, stories, or reference volunteers.

Stories reuse existing organizations (one submission per organization), owner/admin authorization, and platform-admin Radar moderation. All four programme consent flags default false. Every content or consent edit removes approval until reviewed again; withdrawal immediately disables all four flags. No organization name, account identifier or contact appears in anonymous statistics. The single aggregate is suppressed below five approved, opted-in organizations to reduce identification risks. No aggregate filter breakdowns are exposed.

Reference requests require sign-in, enter a private admin queue, and do not email anyone. Admins can see account emails only for currently opted-in, approved participants and requesting users. Maintainers must ask both parties before making an introduction; case-study willingness is not permission to publish a case study. No verified-deployment or endorsement claims are made.

Requesters can withdraw a reference request and reply consent; moderators cannot reopen it or retrieve its email afterward. Story approval snapshots the reviewed organization name, so a later organization rename cannot introduce unreviewed contact information into a public profile. Programme withdrawal does not delete a separately consented legacy map marker. Sensitive text detection is a guardrail, not a guarantee: maintainers must review free text before publication. No automatic outreach, scheduling, contact exchange, or case-study publication is included.

Before deployment, run `supabase/tests/radar-adoption/run_scratch.sh`; it uses a disposable local database only. Preview interaction checks should use isolated fixtures, never fabricated entries in the real catalog. Until setup is applied, the new form displays an unavailable message rather than silently claiming to save.

## Verification

- Consent, validation, organization owner/admin form saves, persistence after reopening, member denial, and withdrawal passed targeted Vitest tests.
- The exact staged SQL passed disposable PostgreSQL tests for owner/admin permissions, member/cross-org/anonymous denial, safe public projections (including existing Radar contacts/tokens), pending/withdrawn publication denial, separate reference/case-study consent, aggregate suppression below five, requester isolation and request withdrawal.
- Browser flows used isolated PostgreSQL-backed request interception: owner saved privately, reloaded, opted into public/reference participation, a platform admin approved through the existing Radar page, a public visitor filtered on-premises production vs evaluation without contact leakage, a prospective adopter submitted/withdrew a request, and owner withdrawal removed profile/contact eligibility. Mobile member denial and overflow were checked; no page errors were observed.
- Connected production data and functions were not changed, and the website was not published. The actual connected-preview save flow remains unavailable until separately approved setup is applied (or a dedicated preview database is provided).