# Testing feedback — explanations & improvement suggestions

Notes from manual testing. No code changed in response to this list — each item below
explains what the thing is, then suggests improvements. Ordered as raised.

## 1. "Are you in danger now" should not appear in the decoy vault

**What it is:** the red **Danger now** button on the vault home jumps straight to the
emergency triage path (991 etc.). After a duress-PIN login the decoy vault renders the
same home screen, so the button is there too.

**Why removing it makes sense:** the decoy exists to look ordinary and calm. A prominent
danger button draws attention, and a coerced survivor shouldn't be guided into revealing
actions by a well-meaning UI element.

**Suggestion:** hide it when `mode === 'decoy'` (the value already exists in
`useAppStore` — `home-screen.tsx` just needs the conditional). Worth deciding as a policy
what else should differ in decoy: real entries are gone, but Settings (change PIN, delete
everything), Export, and Referral could also leak behavior. A "decoy policy" pass over
every screen would be safer than hiding buttons one at a time.

## 2. What the integrity badge / integrity check is

**What it is:** the badge on the vault home runs `verifyIntegrity()` over every stored
entry:

- Inside each encrypted payload is `plaintextSha256` — a SHA-256 of the plaintext. After
  decryption it's recomputed and compared (proves the decrypted content is what was
  written).
- Outside each entry is `chainHash = SHA-256(prevChainHash ‖ iv ‖ ciphertext ‖ createdAt)`
  linking entries in order, so tampering with one stored envelope breaks the chain.

**What it means (be honest):** it detects that stored data was modified or corrupted since
it was written — e.g. someone editing IndexedDB. It does **not** prove the list is
complete (an attacker who deletes entries _and_ fixes the chain would go undetected) and
it is **not** legal/authenticity proof — the chain is unkeyed and device-local. It's a
tamper-_evidence_ aid.

**Suggestion:** keep the badge but make sure its wording says "consistent" rather than
"verified/authentic". If a chain head is ever exported (e.g. inside the evidence
summary — it already is), rollback _can_ be detected against that copy later.

## 3. "Project status" text — needs identifying

I could not find a literal "Project status" string anywhere in the app source or message
catalogs. Candidates for what you saw:

- The **status values** on the partner inbox (`new` / `opened` / `closed`) — legitimate
  workflow labels, probably fine to keep but could be made less technical.
- The **integrity status line** on vault home (§2) — keep, but could be reworded.
- `STATUS.md` / docs shown on the repo GitHub page — not part of the app.

**Action needed:** tell me the exact screen where you saw it and I'll point at the string
to remove. (If it was in the disguise anywhere, it's a real leak — nothing project-ish
should be visible there.)

## 4. How photo/audio downloading works

**Storage:** photos and audio are **not** in the entry JSON — they're stored as separate
encrypted binary blobs in the IndexedDB `files` table, referenced by `mediaIds` inside the
encrypted entry payload. Photos pass through a canvas pipeline and are stored as JPEG
bytes (which also strips EXIF metadata); audio is stored as WebM.

**Viewing:** the entry detail screen decrypts each blob in memory, creates a temporary
`blob:` URL, and renders `<img>` / `<audio controls>`. All blob URLs are revoked on lock.

**Exports:**

- **`.hh` backup** — media **is** included (each file's encrypted bytes, base64'd), so it
  restores fully on import.
- **Printable evidence summary** — media is **not** included today; the document only
  carries text fields, timestamps, and hashes.

**Suggestion:** if photos/audio should be part of the readable evidence package, add an
option to embed decrypted media into the summary HTML (as data-URIs) — with an explicit
warning, since that produces a plaintext file containing evidence. Alternatively export
media as separate files in a zip. Either way, keep it opt-in.

## 5. The two assistant consent options

When you first open the Assistant you get a disclosure screen with two choices:

- **"Send question securely"** — your question is sent _in plaintext_ over HTTPS to our own
  AI service to get a better answer. It's processed in memory only and never stored or
  logged, but it does leave the device — that's why consent is asked.
- **"Keep everything on this device"** — nothing is sent. The same curated answers are
  matched locally with a simpler keyword search. Always works, slightly less accurate.
  54cxr ,mn b?>,mjkop[]=-0p=-0-
  **Suggestion:** remember the choice per session (or offer a "don't ask again" toggle in
  Settings) — re-asking on every visit adds friction to a scared user. But never pre-check
  "send" — the privacy-preserving default should stay the offline one, or at least requi
  an explicit tap.

## 6. How the assistant works in general

It's deliberately **not** an open-domain chatbot:

1. A human-curated dataset (`data/knowledge/*.yaml`, ~20 snippets in 3 languages) is the
   _only_ source of answers — nothing is generated.
2. Online: `/api/assist` proxies to the FastAPI service, which embeds your question
   (multilingual-e5-small) and does a pgvector similarity search + keyword match over the
   snippets, returning the best one plus linked resource IDs.
3. Offline/unreachable: the client runs the same keyword logic over the bundled snippets.
   3-second timeout, deterministic fallback.
4. **Safety rules on every path:** emergency keywords in any language short-circuit to
   triage/991 instead of an answer; every answer carries a mandatory disclaimer; queries
   are never stored or logged server-side.

Why it's built this way: retrieval-only answers can't hallucinate medical/legal advice —
the failure mode degrades to "wrong curated answer", not invented guidance.

## 7. "When did it happen" should reject future dates

**Current:** the editor uses a plain `datetime-local` input with no upper bound, so a
future date is accepted and stored.

**Suggestion:** set `max` on the input to the current datetime AND validate in
`IncidentPayload` (the zod contract) rather than trusting the input — and keep the
"approximate" checkbox working for survivors who aren't sure of the exact time.

## 8. What Discreet mode does

A toggle in Settings (`use-discreet.ts`, stored as `cfg_discreet` in IndexedDB). When on,
the vault shell overlays the whole screen with a `bg-black/40` dim layer
(`vault-shell.tsx`) — everything stays usable but looks muted from a distance, which
helps against **shoulder-surfing** in public.

**Limits:** it's visual only — brightness/contrast tricks can partially defeat it, and it
doesn't hide text from someone reading over your shoulder.

**Suggestion:** make the overlay a setting choice (e.g. dim / very dim) and consider
extending it to reduce contrast of sensitive text. A panic shortcut (e.g. long-press to
toggle) could also help.

## 9. Button to return to the expense app

**Current gap:** once in the vault, the only ways back to the disguise are Quick Exit
(leaves the site entirely), waiting for auto-lock, or switching tabs (locks on hide).
There's no calm "lock and go back" control — which is awkward if someone just wants to
put the phone down normally.

**Suggestion:** add a lock icon-button in the vault header next to the language switcher
that calls the same `lockVault()` used by auto-lock (clears the DEK, returns to the
disguise, stays on the same neutral URL). The plumbing already exists — it's a small UI
addition.

## 10. How to import a backup

**Status: the function exists but there is no UI for it.** `importBackup(json,
passphrase, currentPin)` in `export/lib/backup.ts` is implemented and unit-tested — it
parses the `.hh` file, unwraps the backup DEK with your passphrase, re-wraps it under
your **current** PIN, and writes the envelopes + media back to IndexedDB.

**The intended flow** (once a UI exists): wipe/new device → set up a new PIN → open the
vault → import → pick the `.hh` file → enter the backup passphrase → enter current PIN →
entries + media restored, still unlocked by your own PIN (the passphrase never becomes a
login).

**Suggestion:** add an "Import backup" section to the Export screen (file picker +
passphrase + current PIN fields, success/error states for `ok | badPassphrase | badPin |
invalid`). Until then, the restore path is dead code.

## 11. Eye icon to reveal PIN/passphrase

**Current:** all PIN and passphrase inputs are masked with no reveal option — including
the backup passphrase in Export and the setup wizard fields.

**Suggestion:** add a standard eye/eye-off toggle to the passphrase fields in Export and
the (future) import flow, and consider it for the PIN setup/change screens too. For the
keypad PIN specifically, digits already echo on the PinPad. Make the toggle per-field and
non-persistent (re-mask on blur/lock), and keep it off by default — a revealed secret is
exactly what shoulder-surfers want.

## 12. What partners see and do with a referral

**What they receive:** only what the survivor selected — for each chosen entry:
`title`, `description`, `tags`, `createdAt`, plus a `sharedAt` timestamp and the
**case code**. Media files, location, and `occurredAt` are **not** sent today.

**What they see:** at `/partner`, staff log in (email + scrypt-hashed password, httpOnly
session cookie) → inbox lists referrals as `new` → they load their org's private key file

- passphrase once per session → click **Decrypt** on a referral → the plaintext renders in
  their browser (the server only ever stored ciphertext; nothing decryptable reaches them
  through the backend).

**Actions available:** decrypt (marks it `opened`), read the entries, mark it `closed`.
Every status change writes an `AuditLog` row. Operationally, the case code is the
join-key: the survivor calls the org on its verified number and quotes the code, and the
org matches it to the decrypted referral.

**Gaps / suggestions:**

- Partners currently can't _do_ much beyond read + close — real workflows need notes,
  assignment, or a printable intake summary.
- No notification path — the org must check the inbox; consider how they'd learn a new
  referral exists (this is intentionally low-tech for the demo, but worth designing).
- Media forwarding is a real survivor need (photos of injuries are often the strongest
  evidence) — if added, re-encrypt blobs to the org key too, and disclose the size/risk.
- The private-key file UX (upload file + passphrase every session) works but is clunky;
  an in-browser persisted key guarded by the portal session is a possible improvement.

---

## Priority suggestion for the fixes

1. **Quick wins:** future-date validation (§7), back-to-disguise button (§9), hide Danger
   in decoy (§1), eye toggle (§11).
2. **Real gaps:** import UI (§10), decoy-policy audit (§1), media in evidence/referral
   (§4, §12), locate & remove the stray "project status" text (§3).
3. **Design decisions:** assistant consent persistence (§5), discreet-mode depth (§8),
   partner workflow beyond read+close (§12).
