# Manual End-to-End Test Guide

Walk through every feature by hand and check it behaves as designed.
Last updated: 2026-12-05 — verified against the running app.

## 0. Setup

```bash
docker compose up -d db          # database (already migrated/seeded)
pnpm dev                         # http://localhost:3000
```

Optional extras:

```bash
docker compose --profile ai up -d   # AI assistant service on :8000
pnpm build && pnpm --filter web start  # production server on :3000 (needed for offline tests)
```

**Important:**

- The service worker is **disabled in `pnpm dev`** — offline/reload tests need the production server (`pnpm build` + `pnpm --filter web start`).
- Use an **incognito/private window** or clear site data between full test runs
  (DevTools → Application → Storage → Clear site data) so each run starts fresh.
- Suggested test PINs: real `847293`, duress `112233`. PBKDF2 is intentionally slow —
  setup/unlock can take several seconds. That's normal.

## 1. Disguise shell (expense tracker)

| #   | Steps                                                                           | Expected                                                                                                        |
| --- | ------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| 1.1 | Open `http://localhost:3000`                                                    | "Birr Notes" expense tracker loads. Browser tab title is "Birr Notes". No GBV-related words anywhere on screen. |
| 1.2 | Click **Add expense**, type an amount (e.g. `150`), tap **Save** (normal press) | Expense appears in the list.                                                                                    |
| 1.3 | Add 2–3 more expenses                                                           | List grows; daily/monthly totals update.                                                                        |
| 1.4 | Delete an expense                                                               | It's removed, totals update.                                                                                    |
| 1.5 | Open disguise **Settings**                                                      | Theme toggle, language switcher, "About", install-app hint — all look like a normal budget app.                 |
| 1.6 | Check the displayed date                                                        | Ethiopian calendar date is shown alongside the Gregorian date.                                                  |
| 1.7 | Reload the page                                                                 | Expenses persist (IndexedDB).                                                                                   |

## 2. Hidden setup gesture

| #   | Steps                                                                                 | Expected                                                                                                     |
| --- | ------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| 2.1 | In the disguise, go to **Settings → About**                                           | An innocuous about page.                                                                                     |
| 2.2 | Tap the **"Birr Notes" title 5 times quickly**                                        | PIN setup wizard opens: "Set up your private space".                                                         |
| 2.3 | Try a PIN shorter than 6 digits                                                       | Rejected — minimum 6 digits.                                                                                 |
| 2.4 | Set duress PIN equal to the real PIN                                                  | Rejected — duress must differ from real.                                                                     |
| 2.5 | Complete: real PIN → confirm → duress PIN → confirm → read warning → **Finish setup** | Warning clearly states duress permanently destroys the real vault. Vault opens showing "your private space". |

## 3. Unlocking

| #   | Steps                                                                      | Expected                                                                                                                             |
| --- | -------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| 3.1 | Reload page → **Add expense** → type real PIN → **long-press Save (~1 s)** | Vault opens.                                                                                                                         |
| 3.2 | Lock, then type a wrong PIN (e.g. `999999`) + long-press Save              | **Nothing suspicious happens** — the digits are saved as a normal expense of that amount. No error, no lockout message.              |
| 3.3 | Type the wrong PIN 5+ times                                                | Noticeable ~2 s delay before the expense saves (progressive delay); 10+ fails → ~10 s. A casual user can't tell delay from slowness. |
| 3.4 | Type the real PIN after wrong attempts                                     | Unlocks normally (counter resets).                                                                                                   |

## 4. Duress PIN ⚠ destructive — do this near the END of your test run, or re-setup after

| #   | Steps                                                      | Expected                                                                                                                                      |
| --- | ---------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| 4.1 | Create at least one real vault entry first (see §5)        | —                                                                                                                                             |
| 4.2 | Lock, then unlock with the **duress** PIN                  | A vault opens that looks **identical** — same "your private space" UI with plausible decoy entries. No visible difference from a real unlock. |
| 4.3 | Lock, then try the **real** PIN                            | Falls through to a plain expense save — real vault no longer exists (crypto-shredded).                                                        |
| 4.4 | Reload and inspect IndexedDB in DevTools (`birr-notes` DB) | `records`/`files` tables are empty; wrapped key + salts are gone.                                                                             |

## 5. Vault — entries & integrity

| #   | Steps                                                                                  | Expected                                                              |
| --- | -------------------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| 5.1 | Vault home                                                                             | Welcome, **Danger now** button (red), entry count, integrity badge.   |
| 5.2 | **New entry** → fill title, description, optional date/location, tags → **Save entry** | Appears in **Entries** list.                                          |
| 5.3 | Open the entry                                                                         | Detail view with full content, timestamp, hash info.                  |
| 5.4 | Edit it and save                                                                       | A new version is created; the old one is kept.                        |
| 5.5 | Add a photo or audio attachment (if offered in the editor)                             | Stored encrypted; displays on reopen.                                 |
| 5.6 | Vault home integrity badge                                                             | Shows integrity OK (green).                                           |
| 5.7 | Lock + re-unlock                                                                       | Entries survive — encrypted at rest, decrypted on unlock.             |
| 5.8 | DevTools → IndexedDB → `birr-notes` → `records`                                        | All content is ciphertext (base64 blobs) — no readable text anywhere. |

## 6. Auto-lock & Quick Exit

| #   | Steps                                            | Expected                                                                    |
| --- | ------------------------------------------------ | --------------------------------------------------------------------------- |
| 6.1 | Unlock vault, then switch to another browser tab | On return, vault is locked — back at the disguise.                          |
| 6.2 | Unlock, stay idle 2 min (default)                | Auto-locks to disguise. Timeout configurable in Settings (1/2/5 min).       |
| 6.3 | Press **Esc Esc** quickly                        | Instant exit: keys/state wiped, navigated to `google.com`.                  |
| 6.4 | Click the **Exit** button on any vault screen    | Same — leaves the app entirely.                                             |
| 6.5 | Press browser **Back** after exiting             | Vault does **not** reappear — `location.replace()` removed it from history. |
| 6.6 | Check browser history                            | Only the disguise URL `/` ever appears — no vault URLs exist.               |

## 7. Triage ("Support" tab)

| #   | Steps                                                    | Expected                                                            |
| --- | -------------------------------------------------------- | ------------------------------------------------------------------- |
| 7.1 | Vault → **Support**                                      | "Are you safe right now?" — one question per screen, progress dots. |
| 7.2 | Answer the 3 questions (safety → need → region)          | 1–3 verified resource cards within ~3 taps.                         |
| 7.3 | Tap a phone number                                       | `tel:` intent opens the dialer.                                     |
| 7.4 | Vault home → **Danger now**                              | Jumps straight to emergency (991) path.                             |
| 7.5 | Turn off Wi-Fi / use DevTools offline (production build) | Triage still works fully — resources come from the cached snapshot. |

## 8. Assistant ("Assistant" tab)

| #   | Steps                                                                     | Expected                                                                                                                            |
| --- | ------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| 8.1 | Open Assistant                                                            | Disclosure/consent screen appears first: choose online AI or "keep everything on this device".                                      |
| 8.2 | Pick a suggestion (e.g. "legal help") or type a question                  | Answer from curated dataset + **mandatory disclaimer** + linked resources. With no AI container, the local fallback answers anyway. |
| 8.3 | Type something with an emergency keyword (e.g. "I'm in danger right now") | Short-circuits to triage/emergency instead of a normal answer.                                                                      |
| 8.4 | With `--profile ai` running: same question                                | Answer marked as server-sourced; identical shape (answer + resource IDs + disclaimer).                                              |
| 8.5 | Try Amharic/Afaan Oromoo                                                  | Answers come back in the selected language.                                                                                         |

## 9. Settings

| #   | Steps                                            | Expected                                                                                 |
| --- | ------------------------------------------------ | ---------------------------------------------------------------------------------------- |
| 9.1 | **Language**: switch `en → am → om`              | Instant switch, no reload, no state loss. Native labels (English · አማርኛ · Afaan Oromoo). |
| 9.2 | Switch language **while editing an entry draft** | Draft text is preserved.                                                                 |
| 9.3 | **Theme**: light / dark / system                 | Whole UI re-themes correctly in both modes.                                              |
| 9.4 | **Change PIN**: current PIN → new PIN            | Succeeds; old PIN now behaves like a wrong PIN, new PIN unlocks.                         |
| 9.5 | **Auto-lock**: change to 1 min                   | Lock happens after ~1 min idle.                                                          |
| 9.6 | **Discreet mode**                                | Dim/low-contrast overlay for shoulder-surfing.                                           |
| 9.7 | **"How to open" help**                           | Explains the keypad + long-press gesture.                                                |
| 9.8 | **Delete everything** (double-confirm)           | Vault wiped; app returns to disguise; behaves like fresh install.                        |

## 10. Export & backup (Settings → backup)

| #    | Steps                                                                | Expected                                                                                                                          |
| ---- | -------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| 10.1 | Export encrypted backup                                              | Downloads a `.hh` (`hh-backup/v1`) file after you set a passphrase.                                                               |
| 10.2 | Wipe everything, re-setup, **import the backup** with the passphrase | Entries restored (re-wrapped under the new DEK).                                                                                  |
| 10.3 | Open the **evidence summary**                                        | Printable HTML listing each entry's timestamp, SHA-256, and chain-verification result. `Ctrl+P` / `window.print()` → save as PDF. |

## 11. Referral to an organization (from a triage result)

**One-time setup** (details in the "Referral" section below):

1. `node scripts/generate-org-key.mjs demo-passphrase` → prints `DEMO_ORG_PUBLIC_JWK=...`, writes `org-private-key.json`.
2. Re-seed with that env var: `DEMO_ORG_PUBLIC_JWK='...' pnpm db:seed` — creates `demo-org` + partner login `demo@example.org` / `demo-password`.
3. **Flip `acceptsReferrals: false → true`** on a verified resource (e.g. `data/resources/ewla-helpline.yaml`) — all ship `false`, so no referral button appears otherwise. Then `pnpm db:seed && pnpm db:snapshot`.

| #    | Steps                                                                                                        | Expected                                                                                                                     |
| ---- | ------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------- |
| 11.1 | Create ≥1 vault entry                                                                                        | Referral needs at least one entry to select.                                                                                 |
| 11.2 | **Support** → answer triage so the referral-enabled resource appears (e.g. choose legal help → EWLA)         | Card shows the referral action.                                                                                              |
| 11.3 | Referral flow                                                                                                | Pick "Demo Partner Organization" → tick entries → **exact plaintext preview** → Confirm → encryption happens in the browser. |
| 11.4 | Finish                                                                                                       | Big **case code** (e.g. `XXXX-XXXX`) to quote when calling the org.                                                          |
| 11.5 | DevTools → Network → `POST /api/referrals`                                                                   | Body is only `{orgId, ephemeralPublicKey, iv, ciphertext}` — no plaintext.                                                   |
| 11.6 | `/partner` → `demo@example.org` / `demo-password` → upload `org-private-key.json` + passphrase → **Decrypt** | Referral decrypts in the partner's browser only. Status update writes an AuditLog row.                                       |

Note: only `title`, `description`, `tags`, `createdAt`, and `sharedAt` are sent — media and location are not included in the referral payload. Referral requires connectivity (offline shows an explanatory card).

## 12. Partner portal (`/partner`)

| #    | Steps                                                            | Expected                                                                 |
| ---- | ---------------------------------------------------------------- | ------------------------------------------------------------------------ |
| 12.1 | Prereq: seeded partner user + org (same demo-org seeding as §11) | —                                                                        |
| 12.2 | `http://localhost:3000/partner` → log in                         | httpOnly session cookie set; inbox lists referrals.                      |
| 12.3 | Open a referral, paste/unlock the org private key                | Referral decrypts **in the browser** — server only ever held ciphertext. |
| 12.4 | Update status                                                    | Writes an `AuditLog` row.                                                |

## 13. Offline / PWA (production build only)

| #    | Steps                                                              | Expected                                                                                                                                                          |
| ---- | ------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 13.1 | `pnpm build && pnpm --filter web start`, open `:3000`, wait for SW | DevTools → Application → Service Workers shows an active worker.                                                                                                  |
| 13.2 | DevTools → Network → Offline → reload                              | Disguise renders fully offline; `/data/resources.json` loads.                                                                                                     |
| 13.3 | Install prompt / "Add to Home Screen"                              | Installs as "Birr Notes" with neutral icon.                                                                                                                       |
| 13.4 | Phone test                                                         | Must use HTTPS or a tunnel (`cloudflared tunnel --url http://localhost:3000`) — `http://192.168.x.x` is not a secure context, so SW + `crypto.subtle` won't work. |

## 14. Optional services

| Feature             | How to enable                                   | What to check                                                                                                                  |
| ------------------- | ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| AI assistant        | `docker compose --profile ai up -d`             | `/api/health` → `"ai":"ok"`; assistant answers source = server.                                                                |
| Voice transcription | `ENABLE_TRANSCRIBE=true` + faster-whisper model | Editor's "draft from voice note" → consent → audio → editable draft (date/location/summary). Hidden in Afaan Oromoo by design. |
| Telegram bot        | `TELEGRAM_BOT_TOKEN` in `.env` + `full` profile | Language → need → verified numbers; stores nothing.                                                                            |

## 15. Known gaps to expect (not test failures)

- **Allies (trusted contacts) and Safety Plan screens are built but currently unreachable** —
  no button navigates to them (`goTo('allies')` / `goTo('safetyPlan')` is never called).
  This is a real navigation gap to fix, not a test error.
- Decoy vault after duress is memory-only — after a reload it looks like a fresh install.
- Only Police 991, ambulance 907, and EWLA-7711 are verified; AWSAD + one-stop center are
  hidden until R4 verifies them.
- Evidence "PDF" = printable HTML + `window.print()`; a generated PDF is not implemented.
- Amharic/Oromo strings are machine-drafted — treat wording as unreviewed.

## 16. Automated suite (for comparison)

```bash
pnpm e2e                 # Playwright, 11 tests — needs browser binaries
PW_CHANNEL=msedge pnpm --filter web e2e   # on this machine (chromium download is unreliable)
```

The suite covers: no-GBV-words disguise, setup→unlock→entry round trip, duress shred,
wrong-PIN-as-expense, language-switch draft preservation, quick-exit history, offline
reload, assistant offline fallback, and axe a11y scans.

## Result checklist

```
[ ] 1  Disguise works as a real expense tracker
[ ] 2  Hidden gesture reaches PIN setup; PIN rules enforced
[ ] 3  Real PIN unlocks; wrong PIN saves an expense silently
[ ] 4  Duress PIN opens decoy and shreds the real vault
[ ] 5  Entries encrypt, persist, edit-version, verify integrity
[ ] 6  Auto-lock + Quick Exit + no vault in history
[ ] 7  Triage reaches verified numbers offline in ≤3 taps
[ ] 8  Assistant answers with disclaimer; emergency short-circuits
[ ] 9  All settings work (lang/theme/PIN/auto-lock/discreet/delete)
[ ] 10 Encrypted backup export + restore + printable evidence summary
[ ] 11 Referral encrypts E2E and returns a case code
[ ] 12 Partner portal login + in-browser decrypt + audit log
[ ] 13 Offline reload + installable PWA (production build)
[ ] 14 Optional services behave when enabled
```
