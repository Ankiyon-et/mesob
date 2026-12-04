# BRUH-Enat 2026 · Track 1 — Project Source of Truth & Technical Specification (v2)

|                          |                                                                                                                                                                      |
| ------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Working name**         | Hidden Helper _(placeholder — lock the team brand name before final presentation materials are produced)_                                                            |
| **Hackathon**            | BRUH-Enat Women's Tech Innovation Hackathon 2026 (16 Days of Activism)                                                                                               |
| **Event timing**         | Determined by the organizers; the companion roadmap is intentionally schedule-neutral and does not prescribe implementation dates or effort estimates.               |
| **Track**                | Track 1 — Reporting GBV & Accessing Support                                                                                                                          |
| **Core question**        | "How can technology help women safely report gender-based violence and get the support they need?"                                                                   |
| **Official deliverable** | A functional mobile, web, or USSD prototype demonstrating confidential reporting, referral connections, and survivor safety protocols.                               |
| **Platform decision**    | **Installable PWA only (no native app)** · **Next.js** · **Modular monorepo** · optional backend expansion with **PostgreSQL**, **Docker Compose**, and **FastAPI**  |
| **Languages**            | **Trilingual from the foundation phase: English (`en`), Amharic (`am`), Afaan Oromoo (`om`)**. Tigrinya (`ti`) is supported by the data model and is a stretch goal. |
| **Companion doc**        | `docs/ROADMAP.md` — the step-by-step build plan from an empty repo to the final pitch.                                                                               |

> **What changed from v1** (summary at the end, §13): Docker + Postgres added with a strict "no vault plaintext on the server" policy; Vercel replaced by Docker images; i18n moved from bilingual to trilingual with a concrete i18n architecture; design system + dark/light theming and repo rules are now foundation requirements; crypto design hardened (key wrapping, crypto-shredding duress, hash chain, honest PIN threat model); new features (encrypted referral to verified organizations, safety plan, auto-lock, evidence PDF, encrypted backup, partner portal); judging-rubric gaps closed.

---

## 1. Project Overview & Problem Alignment

### 1.1 The Ethiopian context (EDHS 2024–2025)

- **24%** of women aged 15–49 in Ethiopia have experienced physical violence.
- **8%** have experienced sexual violence.
- **58%** of survivors neither sought help nor disclosed their experience to anyone — driven by stigma, fear of perpetrator retaliation, **lack of privacy on shared/monitored phones**, and fragmented referral pathways.

### 1.2 Solution summary

**Hidden Helper** is an offline-first, survivor-centred **Progressive Web App** disguised as an everyday Ethiopian utility. Behind the disguise, a survivor can:

1. **Document** incidents (text, photo, audio) in an encrypted on-device vault with limited tamper-evidence.
2. **Find help** through a 3-question trauma-informed triage that resolves to verified Ethiopian services (works with 0 KB/s network).
3. **Ask questions** to a strictly grounded, trilingual assistant that only answers from a human-verified dataset.
4. **Decide** if, when, and with whom anything is shared — by exporting an evidence report, or by sending an **end-to-end encrypted referral** to a verified organization that only that organization can open.

### 1.3 Design principles (the hackathon's mandatory ethical framework)

| Principle                 | How we implement it                                                                                                                                                                             |
| ------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Survivor-centred          | Survivor controls every share; no accounts; no automatic reporting; calm, non-judgemental language ("survivor", never "victim").                                                                |
| Privacy & confidentiality | Client-side AES-256-GCM; server never receives vault plaintext; assistant/transcription network use is explicit, disclosed, and optional; no analytics, no third-party scripts, no phone/email. |
| Do no harm                | Disguise shell, Duress PIN with crypto-shredding, Quick Exit, auto-lock, neutral app name/icon/notifications, no GPS by default.                                                                |
| Responsible AI            | Retrieval-only answers from verified data, mandatory disclaimers, emergency escalation, no legal/medical rulings, stateless backend.                                                            |
| Accessibility & inclusion | `en`/`am`/`om` from the foundation phase, low-literacy icon navigation, 48×48 px targets, dark/light themes, works offline and on low-end Android.                                              |

### 1.4 Judging rubric alignment (100 points)

| Criterion (weight)                         | What judges look for                                                                       | Our proof on stage                                                                                                                                                                                                                                                                                                            |
| ------------------------------------------ | ------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Safety, Privacy & Do No Harm (30%)**     | reduced-trace operation, encryption, camouflage, consent, retaliation risk                 | Disguise shell · Dual-PIN (real vs duress) · Duress **crypto-shreds** the vault and shows a convincing decoy · Quick Exit via `window.location.replace()` · AES-256-GCM via Web Crypto · auto-lock on background · no app-store footprint · server never stores vault plaintext                                               |
| **Impact & Relevance (25%)**               | Real Ethiopian GBV realities, reporting, psychosocial, legal coordination                  | Survivor-controlled **delayed reporting** (targets the 58% silence gap) · SHA-256 + ISO timestamp **hash chain** as a tamper-evidence aid (not proof of completeness or legal authenticity) · evidence report PDF for police/EWLA · triage to verified responders (Police 991, EWLA, AWSAD, …) · E2E referral to partner orgs |
| **Feasibility & Inclusion (25%)**          | Local languages (Amharic, Afaan Oromoo, Tigrinya), low-bandwidth/offline, USSD, simplicity | Trilingual UI + data · fully offline core · < 200 KB first-load JS target · low-literacy design · Dockerized for any host · optional USSD/Telegram fallback · Tigrinya-ready data model                                                                                                                                       |
| **Innovation & Technical Execution (20%)** | Originality, quality, AI/crypto use, working demo                                          | Grounded trilingual assistant (pgvector retrieval) · key-wrapping vault with hash chain · E2E encrypted referral (ECDH + AES-GCM) · live, offline-capable demo with deterministic fallbacks                                                                                                                                   |

---

## 2. Scope & Prioritization (MoSCoW)

The MVP is defined by priority and dependency order, not by a fixed implementation duration. Anything not listed under Must is cut without discussion if it threatens the Must list.

> **Governance first:** confirm with organizers whether pre-built boilerplate / repo setup is allowed, and whether code may change between any initial code freeze and the final pitch. The roadmap has a plan for both answers.

### Must-Have — Core MVP

- **M1 Repo foundation** — monorepo, repo rules, design tokens, dark/light theme, trilingual i18n, and the offline PWA shell. Docker/Postgres are **not** required for the core MVP; they are introduced when the directory API, AI service, or referral work is implemented. _(Foundation work comes before feature work — see ROADMAP.)_
- **M2 Disguise shell** — a fully working utility UI (recommended: **Daily Expense Tracker "Birr Notes"** with a numeric keypad) is the default and only entry view; neutral title, icon, manifest, and metadata.
- **M3 Dual-PIN access** — Real PIN typed into the expense keypad + long-press "Save" unlocks the vault. Duress PIN silently **crypto-shreds** the vault key and opens a populated decoy.
- **M4 Quick Exit** — persistent one-tap control (and keyboard `Esc Esc`) that wipes in-memory state and calls `window.location.replace()` to a neutral site.
- **M5 Encrypted evidence vault** — notes + photos + audio, encrypted client-side (AES-256-GCM) before IndexedDB (Dexie) persistence; per-entry SHA-256 + ISO timestamp; hash chain across entries as a limited tamper-evidence aid.
- **M6 Survivor-controlled export** — explicit, manual export of (a) an encrypted backup file and (b) a readable evidence summary. Zero automatic network transmission.
- **M7 3-question triage** — "Are you safe right now?" → "What help do you need?" → "Where are you?" (region) → 1–3 verified services, reachable within 3 taps, offline, with tap-to-call.
- **M8 Trilingual UI** — instant `en` ⇄ `am` ⇄ `om` switching with no state loss, no reload, and no identity leak.
- **M9 Auto-lock** — vault locks (keys dropped from memory) on `visibilitychange` → hidden and after 2 min inactivity.

### Should-Have — High-impact differentiators

- **S1 Grounded assistant** — retrieval-only, trilingual answers from the verified dataset (pgvector + curated answer snippets); mandatory disclaimer; emergency keywords route to triage. Deterministic offline fallback in the client.
- **S2 Resource directory API + Postgres seed** — verified resources served from Postgres via `/api/resources`, cached for offline use; static JSON fallback bundled.
- **S3 Coded "Trusted Ally" SMS** — `sms:` intent pre-filled with a benign coded phrase (e.g., "Can you bring the spices today?") to an encrypted list of trusted contacts.
- **S4 Safety plan builder** — short guided form (safe places, trusted people, documents to keep ready, code word), stored encrypted in the vault.
- **S5 Evidence report PDF** — client-generated, trilingual, includes entry timestamps + hashes + chain verification result.

### Could-Have — Bonus / post-MVP add-ons

- **C1 E2E encrypted referral to a verified organization** — survivor chooses entries → encrypted with the org's public key → ciphertext stored in Postgres → org opens it in the partner portal. Survivor gets a short case code to quote on the phone.
- **C2 Partner portal** (`/partner`, separate auth) — orgs manage their directory entries, keys, and decrypt referrals in-browser.
- **C3 Voice-to-structured-log** — record a short statement; AI service transcribes (Amharic/English) and drafts Date/Location/Summary for the survivor to edit. _Afaan Oromoo is not supported by Whisper — the UI must offer manual entry._
- **C4 Basic-phone fallback** — **one of**: Africa's Talking USSD sandbox menu or a Telegram bot exposing the same verified resource data.
- **C5 Tigrinya (`ti`) localization.**
- **C6 Ethiopian calendar** dates in the disguise app and the evidence report.
- **C7 Pre-recorded audio prompts** for triage questions (low literacy).

### Won't-Have (explicitly out of scope)

- Native iOS/Android store builds.
- Automatic emergency dispatch, silent reporting to police, or any transmission without explicit survivor action.
- Open-domain LLM chat.
- Survivor accounts requiring phone number, email, or ID.
- Location tracking / GPS by default.
- Analytics, ad SDKs, third-party fonts/CDNs, or any third-party script in the survivor app.

---

## 3. Functional Requirements (by module)

| ID    | Module         | Requirement                                                                                                                                                                                                                                                                                                                                                                                                                                                                         | Priority |
| ----- | -------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- |
| FR-01 | Disguise       | App launches into the neutral utility view. HTML `<title>`, manifest `name`/`short_name`, icons, theme color, and `<meta description>` are all neutral (e.g., "Birr Notes"). No GBV wording appears before unlock in the rendered UI, initial HTML, URLs/route names, IndexedDB/database/table names, or storage keys. Vault code and its strings live in lazily loaded chunks (fetched/precached under hashed file names) so they are not part of the disguise's initial document. | M        |
| FR-02 | Disguise       | The utility is genuinely usable (add/list/delete expenses, totals by day/month) so it survives casual inspection.                                                                                                                                                                                                                                                                                                                                                                   | M        |
| FR-03 | Access         | Real PIN → PBKDF2-SHA-256 (≥ 600,000 iterations, 16-byte random salt) derives a KEK that unwraps the vault DEK. Wrong PIN = normal "expense saved" behaviour (no error that reveals a vault).                                                                                                                                                                                                                                                                                       | M        |
| FR-04 | Access         | Duress PIN → deletes the wrapped DEK (crypto-shredding: all vault data becomes unrecoverable), clears memory, then shows a populated decoy vault. No visible UI difference from a real unlock; timing differences are minimized and measured on target devices.                                                                                                                                                                                                                     | M        |
| FR-05 | Access         | First-run setup is only reachable via a hidden gesture in the disguise (documented in the in-app help after unlock). Setup asks for Real PIN (min 6 digits) and Duress PIN (must differ), and must clearly warn the survivor that using the duress PIN permanently destroys the real vault. This behavior requires survivor-centred expert review before real-world use.                                                                                                            | M        |
| FR-06 | Quick Exit     | Visible on every vault/triage/assistant screen; one tap clears in-memory keys/state, closes dialogs, and calls `window.location.replace(NEUTRAL_URL)`. `Referrer-Policy: no-referrer`.                                                                                                                                                                                                                                                                                              | M        |
| FR-07 | Quick Exit     | Sensitive screens never get their own URL (single-route client state), so browser history only ever shows the disguise URL.                                                                                                                                                                                                                                                                                                                                                         | M        |
| FR-08 | Vault          | Entries (text/photo/audio) are encrypted with AES-256-GCM using a fresh 12-byte random IV per encryption before any persistence. Media is stored as encrypted binary blobs (not base64 in JSON).                                                                                                                                                                                                                                                                                    | M        |
| FR-09 | Vault          | Each entry stores `createdAt` (ISO 8601), a SHA-256 digest of the plaintext **inside** the encrypted payload, and an outer `chainHash = SHA-256(prevChainHash ‖ iv ‖ ciphertext ‖ createdAt)` as a tamper-evidence aid. Verification proves internal consistency only; rollback/completeness detection requires an independently preserved chain head.                                                                                                                              | M        |
| FR-10 | Vault          | Survivor can view, edit (creates a new version, old one kept), and delete entries; "Delete everything" requires a confirmation.                                                                                                                                                                                                                                                                                                                                                     | M        |
| FR-11 | Export         | Manual export: (a) encrypted backup `.hh` file (passphrase-protected), (b) readable summary (PDF in S5; plain text/HTML at minimum). Option to strip photo EXIF on readable export.                                                                                                                                                                                                                                                                                                 | M        |
| FR-12 | Lock           | Auto-lock on tab hidden and after 2 min idle; keys exist only in memory (never in localStorage/IndexedDB unwrapped).                                                                                                                                                                                                                                                                                                                                                                | M        |
| FR-13 | Triage         | 3-question wizard reaches verified contacts within 3 taps, fully offline, with tap-to-call (`tel:`) and copy number. "I am in danger now" shortcut goes straight to 991.                                                                                                                                                                                                                                                                                                            | M        |
| FR-14 | i18n           | All UI strings come from message catalogs in `en`, `am`, `om`; switching is instant without navigation or state loss; selected language is stored as a non-identifying preference. CI fails on missing keys.                                                                                                                                                                                                                                                                        | M        |
| FR-15 | Directory      | Verified resources are stored in Postgres, served read-only via `/api/resources`, cached by the service worker, and bundled as a static fallback. Each entry has `verifiedBy` and `lastVerifiedDate`.                                                                                                                                                                                                                                                                               | S        |
| FR-16 | Assistant      | Answers only from verified data/snippets; always returns resource IDs + a disclaimer; emergency intents redirect to triage; never stores queries server-side; times out to a deterministic client fallback in ≤ 3 s.                                                                                                                                                                                                                                                                | S        |
| FR-17 | Trusted Ally   | Trusted contacts stored encrypted; coded SMS opens the native SMS app pre-filled (`sms:`); the app never sends SMS itself.                                                                                                                                                                                                                                                                                                                                                          | S        |
| FR-18 | Safety plan    | Guided safety plan stored encrypted; printable/exportable like evidence.                                                                                                                                                                                                                                                                                                                                                                                                            | S        |
| FR-19 | Referral       | Survivor-selected entries are encrypted to the org's public key (ECDH P-256 + HKDF + AES-256-GCM); server stores only ciphertext + metadata needed for routing; survivor receives a case code; org decrypts in-browser.                                                                                                                                                                                                                                                             | C        |
| FR-20 | Partner portal | Org staff log in (email + password, argon2/bcrypt hashing), manage their resource entries, and read referrals. Not linked from the survivor app.                                                                                                                                                                                                                                                                                                                                    | C        |
| FR-21 | Voice log      | Audio recorded locally, encrypted and stored; optional transcription request is explicit, sends plaintext audio only to our own AI service after consent, and returns an editable draft.                                                                                                                                                                                                                                                                                            | C        |

## 4. Non-Functional Requirements

- **Zero-knowledge vault:** incident entry, media, safety-plan, and trusted-contact content never touches persistent storage unencrypted and never crosses the network in plaintext. Optional assistant queries and voice transcription are explicit exceptions: they may contain plaintext survivor-provided content in transit, must be minimized, processed in memory only, never logged, and clearly disclosed in the UI. Server data policy in §6.4.
- **Offline:** service worker precaches the app shell, disguise, vault, triage, i18n catalogs, fonts, and directory snapshot. Core flows work at 0 KB/s.
- **Performance:** first-load JS for the survivor route **< 200 KB gzipped** (hard ceiling 500 KB total transfer); Lighthouse PWA installable; LCP < 2.5 s on a throttled "Slow 4G" low-end Android profile.
- **Security headers:** strict CSP (`default-src 'self'`; no third-party origins), `Referrer-Policy: no-referrer`, `Permissions-Policy` (camera/microphone only `self`, geolocation `()`), `X-Content-Type-Options: nosniff`, `frame-ancestors 'none'`. Fonts self-hosted via `next/font`.
- **Secure context:** HTTPS required for Service Worker **and** `crypto.subtle`. `localhost` is exempt; phones on LAN are **not** — use a deployed HTTPS URL or a tunnel for phone demos.
- **Accessibility:** WCAG 2.2 AA contrast in both themes; 48×48 px minimum touch targets; 16 px minimum body text (Ethiopic: line-height ≥ 1.6); icon + label on all primary actions; `prefers-reduced-motion` respected; no flashing, sirens, red flood screens, or graphic imagery.
- **Theming:** light, dark, and system modes from the foundation phase; every component must render correctly in both.
- **Reliability:** every network-dependent feature (assistant, transcription, directory refresh, referral) has a deterministic offline fallback for the demo.
- **Portability:** whole stack runs with `docker compose up` on any laptop; production images are multi-stage and run as non-root.
- **Browser support:** Chrome/Android 10+ (primary), Samsung Internet, Firefox Android, Safari iOS 16.4+ (best-effort for install).

---

## 5. Threat Model (keep this honest — judges will probe it)

| Adversary                                | Capability                                                                           | Mitigation                                                                                                         | Residual risk (say this out loud)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| ---------------------------------------- | ------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Abuser glancing at / scrolling the phone | Opens browser, home screen, history                                                  | Disguise app, neutral name/icon, single-URL history, Quick Exit, auto-lock                                         | Browser history still shows the disguise site was visited (it's a "budget app"); install artifacts, downloads, OS backups, and network traces may also remain. This is reduced-trace, not zero-trace.                                                                                                                                                                                                                                                                                                                       |
| Abuser who forces survivor to unlock     | Coercion                                                                             | Duress PIN → crypto-shred + decoy vault                                                                            | If the abuser already knows the real PIN, data is exposed.                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| Abuser with device + forensic skills     | Copies IndexedDB, inspects cached JS/service-worker assets, brute-forces PIN offline | PBKDF2 600k iterations; ciphertext at rest; neutral storage names; lazy vault chunks                               | A 6-digit PIN (10⁶ combos) is **brute-forceable offline** with a GPU. Static code inspection of the JavaScript bundles and service-worker cache can reveal that a hidden vault exists, so the disguise is plausible deniability against casual inspection, not secrecy against forensic analysis. Record-kind tags (`incident`/`ally`/`safetyPlan`), timestamps, and envelope ordering in IndexedDB are unencrypted metadata — accepted residual risk; entry contents remain ciphertext. Offer an optional long passphrase. |
| Network observer / server operator       | Sees traffic & DB                                                                    | TLS; no vault plaintext server-side; referral payloads are ciphertext only; no accounts; no logs of request bodies | Server sees that _some_ device fetched resources or posted a referral (timing/IP). A server operator could inspect plaintext assistant queries or transcription audio in memory even if they are never logged; those features require explicit consent and clear disclosure.                                                                                                                                                                                                                                                |
| Malicious/compromised dependency         | Supply chain                                                                         | Minimal deps, lockfile, `pnpm audit`, no CDN scripts, CSP                                                          | Not eliminable; keep deps small.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| Shoulder-surfing in public               | Sees the screen                                                                      | Calm, low-contrast "discreet mode", no GBV words on the first screen                                               | —                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |

**Duress-PIN safety trade-off:** crypto-shredding protects the survivor if coercion succeeds, but it also permanently destroys evidence the survivor may later need. This is not purely a technical control. The setup flow must explain the consequence in plain language, and the behavior must be reviewed with GBV/survivor-support practitioners before any real-world pilot. Consider making destruction-versus-decoy-only behavior an informed survivor choice in a future iteration.

---

## 6. Architecture

### 6.1 High-level full-stack architecture (optional backend expansion)

The offline core does not require Postgres, the AI service, or API routes: it can run as a statically served PWA with bundled resource data and client-side fallback logic. The diagram below shows the full architecture once the backend track is enabled.

```
             ┌──────────────────────── Docker Compose ─────────────────────────┐
 Phone/PWA   │  web (Next.js standalone, :3000)        ai (FastAPI, :8000)     │
 ┌────────┐  │  ├─ / (disguise + vault SPA, offline)   ├─ /assist  (retrieval)  │
 │Service │◀─┼─▶├─ /partner (portal, server-rendered)  ├─ /transcribe (opt.)    │
 │Worker  │  │  └─ /api/* (resources, assist proxy,    └─ /health               │
 │IndexedDB│ │     referrals, health)  ──────────────▶                          │
 │(cipher) │ │            │ Prisma                                             │
 └────────┘  │            ▼                                                    │
             │  db (PostgreSQL 17 + pgvector)                                  │
             └─────────────────────────────────────────────────────────────────┘
```

- The browser only talks to **same-origin** `/api/*` (CSP `connect-src 'self'`). Next.js proxies `/api/assist` to the AI service.
- The survivor app is a **client-rendered single route** (statically prerendered shell) so it is fully offline-capable and has one history entry.

### 6.2 Key decisions (record each as an ADR in `docs/adr/`)

| #       | Decision                                                                                                  | Why                                                                                                                                              |
| ------- | --------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| ADR-001 | pnpm workspaces + Turborepo monorepo                                                                      | Clear module boundaries, parallel work, cached builds.                                                                                           |
| ADR-002 | Next.js (App Router) + TypeScript strict, `output: "standalone"`                                          | One framework for survivor app, partner portal, and API; small Docker image.                                                                     |
| ADR-003 | Survivor app = single-route client SPA; partner portal = normal server-rendered routes                    | Offline + no sensitive URLs vs. convenience for portal.                                                                                          |
| ADR-004 | Tailwind CSS v4 + shadcn/ui (Radix) + CSS-variable design tokens + `next-themes`                          | Consistent components, dark/light from the foundation phase, own the component code.                                                             |
| ADR-005 | `next-intl` without locale routing; all 3 catalogs bundled client-side for the survivor app               | Instant switching without reload/state loss; neutral URLs; offline.                                                                              |
| ADR-006 | PostgreSQL 17 + pgvector, Prisma ORM, migrations committed for the backend expansion                      | Team familiarity with Prisma; pgvector for assistant retrieval.                                                                                  |
| ADR-007 | Dexie (IndexedDB) for on-device ciphertext                                                                | Async, handles large blobs.                                                                                                                      |
| ADR-008 | Web Crypto API only (no JS crypto libs)                                                                   | Native, audited, fast; small bundle.                                                                                                             |
| ADR-009 | Serwist for the service worker                                                                            | Maintained Workbox successor with Next.js integration.                                                                                           |
| ADR-010 | AI service in Python/FastAPI, optional Compose profile; retrieval-first, no generative answers by default | Avoids generative hallucination; retrieval mistakes remain possible, so answers come from human-written snippets with fallbacks and disclaimers. |
| ADR-011 | Docker Compose for full-stack dev and prod; deploy images to any VPS/PaaS with HTTPS                      | Matches team requirement; portable; HTTPS needed for PWA.                                                                                        |

### 6.3 Monorepo structure

```
bruh-enat/
├── apps/
│   └── web/                         # Next.js (survivor PWA + partner portal + API)
│       ├── public/                  # neutral icons, manifest assets
│       └── src/
│           ├── app/
│           │   ├── layout.tsx       # fonts, ThemeProvider, neutral metadata
│           │   ├── page.tsx         # survivor SPA entry (disguise → vault)
│           │   ├── manifest.ts      # neutral PWA manifest
│           │   ├── sw.ts            # Serwist service worker
│           │   ├── partner/         # partner portal (C2)
│           │   ├── dev/ui/          # kitchen-sink page (dev only)
│           │   └── api/
│           │       ├── health/route.ts
│           │       ├── resources/route.ts
│           │       ├── assist/route.ts      # proxy → ai service, with fallback
│           │       └── referrals/route.ts   # ciphertext only (C1)
│           ├── modules/             # one folder per feature, owned by one person
│           │   ├── disguise/        # expense tracker UI, PIN trigger, decoy data
│           │   ├── access/          # PIN setup, unlock, duress, auto-lock, session store
│           │   ├── exit/            # Quick Exit button + hotkey + state wipe
│           │   ├── vault/           # entry list/editor, media capture, Dexie repo
│           │   ├── export/          # backup file, evidence report/PDF
│           │   ├── triage/          # wizard, resource cards, tel/sms
│           │   ├── allies/          # trusted contacts, coded SMS (S3)
│           │   ├── safety-plan/     # S4
│           │   ├── assistant/       # chat UI + client fallback (S1)
│           │   ├── referral/        # E2E referral (C1)
│           │   └── settings/        # language, theme, PIN change, wipe
│           │       └── (each module: components/ hooks/ lib/ store/ index.ts)
│           ├── shared/              # app-wide hooks, lib, providers (no feature logic)
│           └── i18n/                # next-intl config, LocaleProvider
├── packages/
│   ├── ui/          # design system: globals.css tokens, shadcn components, icons, cn()
│   ├── i18n/        # messages/{en,am,om}/{namespace}.json + key-check script + types
│   ├── contracts/   # zod schemas + inferred TS types (single source for web, api, ai)
│   ├── crypto/      # pure TS Web Crypto helpers (KDF, wrap/unwrap, AES-GCM, hash chain, ECDH)
│   ├── db/          # prisma/schema.prisma, migrations, seed, exported client
│   └── config/      # shared eslint, tsconfig, prettier configs
├── services/
│   └── ai/          # FastAPI: main.py, retrieval.py, transcribe.py, tests/, Dockerfile
├── data/
│   ├── resources/   # verified directory source files (YAML/JSON) — Role 4 owns
│   └── knowledge/   # curated assistant snippets per language
├── docker/          # web.Dockerfile, ai.Dockerfile, init SQL (CREATE EXTENSION vector)
├── docker-compose.yml          # dev
├── docker-compose.prod.yml     # prod overrides
├── docs/            # SPEC.md, ROADMAP.md, adr/, design-system.md, i18n-glossary.md, demo-script.md
├── .github/         # workflows/ci.yml, CODEOWNERS, PR & issue templates
└── (root) package.json, pnpm-workspace.yaml, turbo.json, .env.example, .nvmrc, .editorconfig, README.md, CONTRIBUTING.md
```

**Module rules** (enforced by `eslint-plugin-boundaries`):

- A module may import from `shared/`, `@bruh/ui`, `@bruh/i18n`, `@bruh/contracts`, `@bruh/crypto`, and **only the public `index.ts`** of another module.
- `packages/*` never import from `apps/*`.
- Only `packages/db` touches Prisma; only server code (`app/api`, `app/partner`) imports `@bruh/db`.
- `packages/crypto` has zero dependencies and 100% unit-test coverage of its public functions.

### 6.4 Data placement policy (what lives where)

| Data                                                   | Browser (IndexedDB)                                        | Postgres                                        | AI service                                                                          |
| ------------------------------------------------------ | ---------------------------------------------------------- | ----------------------------------------------- | ----------------------------------------------------------------------------------- |
| Incident entries, media, safety plan, trusted contacts | **Ciphertext content only** (see metadata note below)      | Never                                           | Never                                                                               |
| Wrapped DEK, salts, KDF params                         | Yes                                                        | Never                                           | Never                                                                               |
| Language / theme preference                            | localStorage (non-sensitive)                               | Never                                           | Never                                                                               |
| Verified resource directory                            | Cached copy                                                | **Source of truth**                             | Read-only copy                                                                      |
| Assistant knowledge snippets + embeddings              | Small fallback set                                         | **Yes (pgvector)**                              | Reads                                                                               |
| Assistant queries                                      | Memory only while in use                                   | Never stored                                    | Plaintext in transit when online; processed in memory, **never logged**             |
| Voice audio for transcription (C3)                     | Encrypted at rest unless explicitly sent for transcription | Never stored                                    | Plaintext in transit only after explicit consent; processed in memory and discarded |
| Referral payloads (C1)                                 | —                                                          | **Ciphertext + org id + case code + createdAt** | Never                                                                               |
| Partner orgs, staff accounts, org public keys          | —                                                          | Yes                                             | —                                                                                   |
| Audit log (partner actions)                            | —                                                          | Yes (no survivor data)                          | —                                                                                   |

**IndexedDB metadata limitation:** the current envelope index may leave non-content metadata such as record type/kind, creation time, record count, and ordering outside the encrypted payload. This does not reveal entry content, but it can reveal that hidden records exist and when they were created. Treat this as an accepted residual risk for the prototype. If stronger secrecy is required, store opaque envelopes without plaintext type/time indexes and decrypt/sort them in memory.

### 6.5 Crypto design

- **Key hierarchy:** random 256-bit **DEK** (AES-GCM, non-extractable after import) encrypts all entries. The DEK is stored **wrapped** (AES-KW or AES-GCM) by a **KEK** derived from the Real PIN with PBKDF2-SHA-256 (600k iterations, 16-byte salt). Changing the PIN re-wraps the DEK only.
- **Duress PIN:** stored as a separate PBKDF2 verifier. On match → delete the wrapped DEK + salts (crypto-shred), wipe the Dexie ciphertext tables in the background, generate a decoy DEK, populate decoy entries, open the decoy vault. Run the real-PIN derivation too, so the work is comparable and timing differences are reduced; exact timing equality cannot be guaranteed across devices.
- **Wrong PIN:** behaves like a normal expense entry (adds an expense of that amount) — no error, no lockout UI that reveals a vault. Add an internal attempt counter with progressive delay.
- **Per-entry:** fresh 12-byte IV; payload = JSON `{…fields, plaintextSha256}`; media stored as separate encrypted blobs referenced by id.
- **Hash chain (limited tamper-evidence):** `chainHash_n = SHA-256(chainHash_{n-1} ‖ iv ‖ ciphertext ‖ createdAt)`; genesis = SHA-256("hh-genesis" ‖ vaultId). The evidence report prints each entry's `plaintextSha256`, `createdAt`, the latest chain head, and the chain verification result. Because the chain is unkeyed and device-local, verification proves internal consistency only. It cannot prove completeness or detect rollback unless a chain head was independently preserved (for example in an exported report stored elsewhere). Do not present it as legal proof or cryptographic authenticity.
- **Backup file:** DEK re-wrapped with a KEK from a user passphrase (PBKDF2 600k); file contains wrapped DEK + all envelopes; versioned format `hh-backup/v1`.
- **Referral (C1):** org has an ECDH P-256 key pair (private key generated and kept in the partner's browser, exported encrypted with their passphrase). Survivor creates an ephemeral key pair → ECDH → HKDF-SHA-256 → AES-256-GCM key → encrypts selected entries. Server stores `{orgId, ephemeralPublicKey, iv, ciphertext, caseCode, createdAt}`.
- **Never:** reuse an IV, store unwrapped keys, log payloads, use `Math.random()` for anything security-related (use `crypto.getRandomValues`).

### 6.6 Core data contracts (`packages/contracts`, zod → TS types)

```ts
// locale.ts
export const LOCALES = ['en', 'am', 'om'] as const; // 'ti' added when C5 lands
export type Locale = (typeof LOCALES)[number];
export const LocalizedString = z.object({
  en: z.string().min(1),
  am: z.string().min(1),
  om: z.string().min(1),
  ti: z.string().optional(),
});

// vault.ts
export const EncryptedEnvelope = z.object({
  id: z.string().uuid(),
  version: z.literal(1),
  kind: z.enum(['incident', 'safetyPlan', 'ally', 'media']),
  createdAt: z.string().datetime(),
  iv: z.string(), // base64, 12 bytes
  ciphertext: z.string(), // base64 (media blobs stored as ArrayBuffer in a separate table)
  chainHash: z.string(), // hex SHA-256
  prevId: z.string().uuid().nullable(),
});
export const IncidentPayload = z.object({
  title: z.string().max(120),
  description: z.string().max(10_000),
  occurredAt: z.string().optional(), // survivor-entered, may be approximate
  location: z.string().max(200).optional(),
  mediaIds: z.array(z.string().uuid()).default([]),
  tags: z
    .array(z.enum(['physical', 'sexual', 'emotional', 'economic', 'online', 'other']))
    .default([]),
  plaintextSha256: z.string(),
});

// directory.ts
export const ResourceCategory = z.enum([
  'emergency',
  'police',
  'legal',
  'shelter',
  'medical',
  'psychosocial',
  'hotline',
]);
export const HelpResource = z.object({
  id: z.string(),
  name: LocalizedString,
  description: LocalizedString,
  category: ResourceCategory,
  phones: z.array(z.string()).min(1),
  region: z.string(), // e.g. 'addis-ababa', 'oromia', 'national'
  hours: LocalizedString,
  servicesOffered: z.array(z.string()),
  isFree: z.boolean(),
  acceptsReferrals: z.boolean().default(false),
  publicKey: z.string().optional(), // JWK, for C1
  verifiedBy: z.string(),
  lastVerifiedDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});

// ai.ts
export const AssistRequest = z.object({
  query: z.string().min(1).max(500),
  language: z.enum(LOCALES),
});
export const AssistResponse = z.object({
  answer: z.string(),
  recommendedResourceIds: z.array(z.string()),
  isEmergency: z.boolean(),
  disclaimer: z.string(),
  source: z.enum(['server', 'offline-fallback']),
});
export const TranscribeResponse = z.object({
  transcript: z.string(),
  structuredDraft: z.object({
    date: z.string().optional(),
    location: z.string().optional(),
    summary: z.string(),
  }),
});
```

### 6.7 Postgres schema (Prisma, `packages/db/prisma/schema.prisma` — summary)

- `Resource` (id, slug, category, region, phones[], servicesOffered[], isFree, acceptsReferrals, verifiedBy, lastVerifiedDate, orgId?, createdAt, updatedAt) + `ResourceTranslation` (resourceId, locale, name, description, hours) — or `Json` columns validated by zod.
- `KnowledgeSnippet` (id, locale, question, answer, resourceIds[], tags[], embedding `Unsupported("vector(384)")`).
- `Organization` (id, name, publicKeyJwk, isVerified) · `PartnerUser` (id, orgId, email, passwordHash, role) · `AuditLog` (id, actorId, action, targetId, createdAt, updatedAt).
- `Referral` (id, orgId, caseCode unique, ephemeralPublicKey, iv, ciphertext, status `new|opened|closed`, createdAt, updatedAt).
- **Seed:** `data/resources/*.yaml` and `data/knowledge/*.yaml` → `pnpm db:seed`.

### 6.8 API surface (Next.js route handlers, all validated with zod)

| Method & path                                                                         | Purpose                                                    | Auth                            |
| ------------------------------------------------------------------------------------- | ---------------------------------------------------------- | ------------------------------- |
| `GET /api/health`                                                                     | liveness + DB check                                        | none                            |
| `GET /api/resources?region=&category=`                                                | verified directory (with `ETag`, cacheable)                | none                            |
| `POST /api/assist`                                                                    | proxy to AI service, 3 s timeout, returns `AssistResponse` | none, rate-limited              |
| `POST /api/transcribe`                                                                | proxy audio to AI service (C3)                             | none, rate-limited, size-capped |
| `POST /api/referrals`                                                                 | store ciphertext referral, return case code (C1)           | none, rate-limited              |
| `GET /api/partner/referrals`                                                          | list org referrals (C2)                                    | partner session                 |
| `CRUD /api/partner/resources`                                                         | manage own directory entries (C2)                          | partner session                 |
| No endpoint logs request bodies. Rate limiting by IP in memory (sufficient for demo). |

---

## 7. UI/UX, Design System & Theming (foundation requirement)

Full rules live in `docs/design-system.md` (created in ROADMAP Phase 3). Non-negotiables:

- **Tokens, not colors:** all colors, radii, spacing, and shadows come from CSS variables in `packages/ui/src/styles/globals.css`, mapped into Tailwind v4 via `@theme`. No hex/rgb values in components.
- **Semantic tokens:** `background, foreground, card, muted, primary, secondary, accent, destructive, success, warning, border, input, ring, exit` — each defined for `:root` (light) and `.dark`.
- **Palette direction:** calm, warm, low saturation (e.g., warm sand neutrals + deep teal/indigo primary); red reserved for destructive actions only; Quick Exit uses a dedicated `exit` token with ≥ 7:1 contrast.
- **Themes:** `next-themes` with `attribute="class"`, default `system`, toggle in settings (and in the disguise app's own settings, so it looks normal).
- **Typography:** `Noto Sans Ethiopic` for Amharic (and Tigrinya), `Noto Sans` (or Inter) for English/Afaan Oromoo, loaded with `next/font` (self-hosted). Applied via `:lang(am)` selectors; Ethiopic line-height ≥ 1.6; base 16 px.
- **Components:** only from `@bruh/ui` (shadcn-generated, customized once). Variants with `cva`, class merging with `cn()`. Icons: `lucide-react` only.
- **Low-literacy:** icon + short label on every primary action; one decision per screen in triage; progress dots; large tap targets (≥ 48 px).
- **Trauma-informed:** no sirens, flashing, or red flood screens; soft transitions honoring `prefers-reduced-motion`; never blame-oriented copy; always show "You can leave at any time" + Quick Exit.
- **Every PR with UI** includes screenshots in **light + dark** and **en + am + om**.

## 8. Internationalization (foundation requirement)

- **Locales:** `en` (source of truth for keys), `am` (Ge'ez/Fidel script), `om` (Qubee/Latin script). `ti` prepared in data model.
- **Library:** `next-intl`, ICU message syntax, **no locale prefix in URLs**.
- **Catalogs:** `packages/i18n/messages/{locale}/{namespace}.json`, one namespace per module (`disguise`, `access`, `vault`, `triage`, `assistant`, `settings`, `common`, `partner`). Each module owner edits only their namespace → no merge conflicts.
- **Rules:** no hard-coded user-facing strings (ESLint rule); no string concatenation — use ICU placeholders/plurals; keys are `namespace.section.item`; CI script fails if any key is missing or extra in any locale; untranslated drafts are marked in a `_review` list and must be cleared before the demo.
- **Data:** resource names/descriptions/hours and assistant snippets are `LocalizedString` (all three required).
- **Glossary:** `docs/i18n-glossary.md` fixes the translation of sensitive terms (survivor, violence, consent, report, shelter, legal aid…) in all three languages, reviewed by native speakers.
- **Default language:** first launch follows the device language if it is `am`/`om`/`en`, otherwise `am`. The switcher shows native names: **English · አማርኛ · Afaan Oromoo**.
- **Formatting:** `Intl.DateTimeFormat`/`Intl.NumberFormat` per locale; optional Ethiopian calendar display (C6).

## 9. Assistant (Responsible AI)

- **Retrieval-first:** embed the query (multilingual model, e.g. `intfloat/multilingual-e5-small`, 384-dim, XLM-R base that covers Amharic and Afaan Oromoo — **validate quality on 20 test questions per language**), search `KnowledgeSnippet` in pgvector + keyword match, return the top curated answer in the requested language and linked resources.
- **Optional generation** (only if time allows and quality is verified): an LLM may _rephrase_ the retrieved snippet; it may not add facts. Default for the demo is **no generation**.
- **Safety rules:** emergency keywords (in all 3 languages) short-circuit to triage + 991; disclaimer on every answer; no legal/medical decisions; no storage or logging of queries; 3 s timeout → client fallback with the same keyword/snippet logic over the bundled dataset.
- **Voice (C3):** `faster-whisper` (small/medium) for `am`/`en`; Amharic accuracy is limited — the draft is always editable; Afaan Oromoo → manual entry.

## 10. Verified Resource Data

- Owner: Role 4. Each entry needs a source, verifier name, and `lastVerifiedDate`. Minimum for the MVP: **Police 991**, ambulance, **EWLA** (Ethiopian Women Lawyers Association), **AWSAD** (Association for Women's Sanctuary and Development), at least one medical one-stop center, and at least one psychosocial service, covering Addis Ababa + Oromia.
- **Do not ship any phone number that has not been verified by calling it or by an official source.** Unverified entries are flagged and hidden from the UI.

## 11. Team Roles, Module Ownership & Git Workflow

### 11.1 Roles (hackathon rule: teams of **3–5**; roles can be combined)

| Role                                                                                                                                      | Owns                                                         | Modules / folders                                                                               |
| ----------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------ | ----------------------------------------------------------------------------------------------- |
| **R1 Tech Lead / Platform**                                                                                                               | Repo setup, Docker, CI, contracts, crypto, vault, PWA        | `packages/{config,contracts,crypto,db}`, `modules/{access,vault,export}`, `docker/`, `.github/` |
| **R2 UI/UX & Frontend Lead**                                                                                                              | Design system, themes, disguise, triage, exit                | `packages/ui`, `modules/{disguise,exit,triage,allies,safety-plan,settings}`                     |
| **R3 AI / Data**                                                                                                                          | AI service, retrieval, assistant UI, referral                | `services/ai`, `modules/{assistant,referral}`, `app/api/assist`                                 |
| **R4 Social / Legal & Pitch**                                                                                                             | Verified data, translations, safety audit, deck, demo script | `data/`, `packages/i18n/messages/{am,om}`, `docs/i18n-glossary.md`, `docs/demo-script.md`       |
| _Two developers:_ Dev A = R1 + R3, Dev B = R2; the non-developer teammates take R4 (split `am`/`om` translation between native speakers). |

### 11.2 Repo rules (summary — full text in `CONTRIBUTING.md`)

1. `main` is protected and always deployable: PR + 1 approval + green CI; no direct pushes; squash merge.
2. Branches: `feat/<module>-<short>`, `fix/<module>-<short>`, `chore/…`, `docs/…`.
3. Conventional Commits (`feat(vault): add hash chain`), enforced by commitlint + Husky.
4. Pre-commit: Prettier + ESLint on staged files (lint-staged); pre-push: typecheck.
5. **Contract lock:** changes to `packages/contracts`, `packages/crypto` public API, `globals.css` tokens, or the Prisma schema need approval from all module owners (CODEOWNERS).
6. Merge small, green changes to `main` frequently when working in parallel; rebase before merging.
7. No secrets in git (`.env` ignored, `.env.example` maintained). No `console.log` of user data.
8. UI PRs include light/dark × en/am/om screenshots; new strings exist in all 3 locales.
9. Definition of Done: lint + typecheck + tests green, works offline (if applicable), works in both themes and 3 languages, docs updated.

---

## 12. Risk Mitigation & Judge Q&A Readiness

- **Venue Wi-Fi fails:** core app is 100% offline (service worker, Web Crypto, IndexedDB). Assistant falls back to the bundled client logic within 3 s. Keep a local `docker compose` stack on a laptop + phone hotspot as a backup, and a recorded demo video.
- **"Can you really clear browser history?"** No — browsers don't let sites do that. We use `window.location.replace()` (back button can't return), a single neutral URL for all sensitive screens, no app-store footprint, no vault-content plaintext at rest, and duress crypto-shredding.
- **"Is a 6-digit PIN secure?"** Against a casual abuser, yes (disguise + duress + auto-lock). Against forensic brute force, a short PIN is weak; we support an optional long passphrase and explain this trade-off openly.
- **"Why do you need a server/Postgres at all?"** Only for things that must be shared and verified: the resource directory (updated by verified orgs), assistant knowledge, and E2E-encrypted referrals. The server never sees vault plaintext; assistant/transcription network use is optional, explicit, and disclosed (show the data placement table).
- **"AI hallucination?"** Retrieval-only answers written and verified by humans in all three languages; no generation by default; emergency short-circuit; disclaimers; stateless.
- **"What if the abuser finds the app on the home screen?"** It's a working budget app with real entries; the vault entry point is a PIN typed into a normal keypad; wrong PINs just add an expense.
- **"Sustainability?"** Docker images deploy anywhere (government data center, NGO VPS); partner portal lets orgs maintain their own directory entries; no per-user cost (no SMS/LLM API fees by default).

## 13. Changes vs. v1 (for the team)

| Area           | v1                                               | v2                                                                                                                                     |
| -------------- | ------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------- |
| Hosting        | Vercel + Render                                  | Docker Compose (web, db, ai) for dev & prod; HTTPS requirement documented                                                              |
| Database       | none                                             | PostgreSQL 17 + pgvector via Prisma, with strict data-placement policy                                                                 |
| Languages      | Bilingual base, `om`/`ti` as should-have         | Trilingual `en`/`am`/`om` as a Must foundation requirement; `ti` stretch; concrete i18n architecture + glossary + CI key check         |
| Design         | Tailwind only                                    | Design tokens, shadcn/ui component library, light/dark/system themes, design-system doc, kitchen-sink page — set up before features    |
| Repo rules     | 4 git rules                                      | Full CONTRIBUTING, CODEOWNERS, commitlint, lint-staged, CI, module-boundary lint, DoD                                                  |
| Crypto         | PBKDF2 → AES key; plaintext hash stored in clear | DEK/KEK key wrapping, crypto-shredding duress, plaintext hash inside ciphertext, hash chain, encrypted backup, honest PIN threat model |
| Quick Exit     | `location.replace`                               | + single-route history, `no-referrer`, state wipe, hotkey                                                                              |
| New features   | —                                                | Auto-lock, safety plan, evidence PDF, encrypted backup, E2E referral, partner portal, Ethiopian calendar, audio prompts                |
| Data contracts | `mediaBase64` in payload; `om`/`ti` optional     | Media as encrypted blobs; versioned envelopes; `om` required; zod runtime validation                                                   |
| AI             | RAG + Whisper, unspecified LLM                   | Retrieval-first with curated trilingual snippets, generation optional; Whisper limits for Amharic/Oromo stated                         |
| Team           | 4 roles                                          | Roles mapped to folders + 2-developer variant; hackathon 3–5 member rule noted                                                         |
