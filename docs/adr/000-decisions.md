# ADR-000: Project decisions register

- Status: Living document
- Date: 2026-12-03

This file records the Phase 0 decisions table from `docs/ROADMAP.md`. Values marked **working default** come from the specification or roadmap recommendation and still require explicit team confirmation. Values marked **pending** must not be treated as locked.

| Decision                        | Value                                                                                                                      | Status          |
| ------------------------------- | -------------------------------------------------------------------------------------------------------------------------- | --------------- |
| Team members & roles            | Pending team confirmation; temporary repository owner in CODEOWNERS: `@Ankiyon-et`                                         | Pending         |
| Governance track                | Track A assumed for local planning; organizers must confirm whether preparation is allowed                                 | Pending         |
| Brand name / disguise name      | Hidden Helper / Birr Notes                                                                                                 | Working default |
| Disguise concept                | Daily expense tracker with a numeric keypad                                                                                | Working default |
| Unlock gesture / setup gesture  | Type the PIN in the amount keypad and long-press Save for at least 1 second / tap the app logo 5 times in Settings → About | Working default |
| Quick Exit URL                  | `https://www.google.com`                                                                                                   | Working default |
| Deploy target + domain          | Docker-compatible HTTPS host and domain pending                                                                            | Pending         |
| npm scope                       | `@bruh`                                                                                                                    | Accepted        |
| Default locale on first run     | Device language when it is `en`, `am`, or `om`; otherwise `am`                                                             | Working default |
| Node / pnpm / Postgres versions | Node 24 LTS / pnpm 11.29.0 pinned by `packageManager` / PostgreSQL 17 + pgvector                                           | Accepted        |

## Confirmation required

Before the end of Phase 2 review, the team should replace this table's pending and working-default values with explicit decisions, update CODEOWNERS with real GitHub usernames, and record the chosen governance track.
