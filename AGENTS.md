# AGENTS.md

Guidance for AI coding agents working in this repository.

## Provider presentation

- Keep directory pricing summaries provider-scoped and optional, and link them to the provider's pricing anchor so one vendor's rates are never implied for the whole marketplace.
- Keep Runtime first-run examples in a separate presentation data module using catalog image references; local evaluation must not change production catalog or builder configuration.

## Security boundaries

- Radar adoption stories reuse organizations and owner/admin management; private base tables expose only consented, reviewed public RPC projections, and maintainer-only contact access must recheck current consent. Stage preview schema outside migrations because the connected database serves production.

- Organization renaming uses UUID-scoped updates under the existing owner/admin RLS policy and shared creation validation; organization lists use a user-scoped query cache so settings and switchers refresh together.
- Platform-admin organization renames go through the `admin_rename_organization` RPC (checks `is_platform_admin`, audits the change) rather than widening the organizations UPDATE policy.
- Stage unapproved data corrections outside `supabase/migrations` and verify against isolated fixtures; apply through the database workflow only in the separately authorized live-data step.

- Work alerts must derive recipients and content from caller-created work logs and verified provider-customer relationships, not request-supplied organization IDs or text.
- Workspace file locations and ownership are immutable; summarizers must validate workspace paths and download with the caller's Storage permissions to prevent privileged cross-workspace reads.
- Paid builder generation requires a server-validated, non-anonymous caller; catalog browsing and planning remain public to preserve the exploratory workflow.

## Elsa 4 presentation

- Share Elsa 4 briefing data between the React page and prerender output so preview scope and external architecture references stay aligned.

## PR reviewers

- Before opening a PR, read `.github/reviewers.md` and request exactly one live advisory reviewer from the list once the PR is open. If it declines or skips, request another live one.
- If no reviewer in the list is live (the case today), skip the advisory request and say so in the PR description. The merge gate still applies.
- The PR author (human or agent, including Codex) never reviews or approves its own PR.
- Advisory reviews never replace the merge gate: an independent Elsa 3 Code Review `APPROVE + HIGH @ <head sha>` (the full 40-character SHA of the PR's current head commit) plus green CI (CodeQL, GitGuardian and license/cla). Any push after the approval needs a re-review on the new head.
- `main` has no branch protection and Lovable commits straight to `main`, so the gate covers PRs only, by convention.
- Update `.github/reviewers.md` whenever a reviewer is added, removed, runs out of credits, or changes how it is requested.
