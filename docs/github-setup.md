# GitHub configuration checklist

Phase 2 includes repository settings that cannot be represented fully in committed files. A repository administrator must apply these settings in GitHub.

## Branch protection

Protect `main` with the following rules:

- Require a pull request before merging.
- Require at least 1 approval.
- Require status checks to pass once CI exists in Phase 7.
- Require branches to be up to date before merging.
- Dismiss stale approvals when new commits are pushed.
- Block force pushes.
- Block branch deletion.
- Allow squash merge only.
- Automatically delete head branches after merge.

Because `dev` is currently the active integration branch, applying the same protection rules to `dev` is recommended until the team returns to the roadmap's `main`-based flow.

## Labels

Create these module labels:

| Label             | Suggested color | Purpose                        |
| ----------------- | --------------- | ------------------------------ |
| `mod:disguise`    | `#7c3aed`       | Disguise expense-tracker shell |
| `mod:access`      | `#2563eb`       | PIN setup, unlock, auto-lock   |
| `mod:exit`        | `#dc2626`       | Quick Exit                     |
| `mod:vault`       | `#0891b2`       | Encrypted evidence vault       |
| `mod:export`      | `#4f46e5`       | Backup and evidence export     |
| `mod:triage`      | `#059669`       | Support triage                 |
| `mod:allies`      | `#65a30d`       | Trusted allies                 |
| `mod:safety-plan` | `#16a34a`       | Safety plan                    |
| `mod:assistant`   | `#9333ea`       | Grounded assistant             |
| `mod:referral`    | `#c026d3`       | Encrypted referrals            |
| `mod:partner`     | `#0284c7`       | Partner portal                 |
| `mod:settings`    | `#64748b`       | Settings and disguise settings |

Create these cross-cutting labels:

| Label      | Suggested color | Purpose                         |
| ---------- | --------------- | ------------------------------- |
| `must`     | `#b91c1c`       | MoSCoW Must-have scope          |
| `should`   | `#ea580c`       | MoSCoW Should-have scope        |
| `could`    | `#ca8a04`       | MoSCoW Could-have scope         |
| `blocked`  | `#111827`       | Waiting on a dependency/person  |
| `i18n`     | `#0f766e`       | Translation/localization work   |
| `design`   | `#db2777`       | Design system or UX work        |
| `security` | `#991b1b`       | Security/privacy-sensitive work |

## Project board

Create a GitHub Projects Kanban board with these columns:

1. Backlog
2. Ready
3. In progress
4. Review
5. Done

Populate the board with one issue per Phase 9 module heading in `docs/ROADMAP.md`, then apply the relevant `mod:*`, priority (`must`/`should`/`could`), and owner labels. Keep foundation tasks visible only until their phase is complete.

## Current blocker

The local environment used for the Phase 2 file setup does not have the GitHub CLI installed or an authenticated GitHub API session. These settings therefore need to be applied manually by a repository administrator or rerun later through an authenticated automation workflow.
