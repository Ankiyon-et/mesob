# `access` module

- Owner: unassigned
- Purpose: PIN setup, unlock, duress access, auto-lock, and session keys.
- Public API: `PinSetup`, `tryUnlock`, `createVault`, `changePin`, `deleteEverything`, `validatePins`, `hasVault`, `shredVaultData`, `getDek`/`setDek`/`clearDek`, `MIN_PIN_LENGTH`, `failureDelay`
- i18n namespace: `access`

Other modules may import only from `index.ts`. Internal components, hooks, libraries, and stores are private.

## Security design notes

### Constant-work unlock

`tryUnlock` always derives both the real KEK and the duress verifier hash and always
attempts the DEK unwrap, regardless of which PIN was typed. Real, duress, and wrong
attempts perform the same PBKDF2 work, so timing cannot distinguish them. Perceptible
timing equality on the target device still requires the low-end Android hardware spike
(deferred; see STATUS.md).

### Wrong-PIN progressive delay

Failed attempts increment a hidden counter stored under a neutral IndexedDB settings key.
The delay is applied **before** the result is returned:

- 1–4 failures: no added delay
- 5–9 failures: 2 seconds
- 10+ failures: 10 seconds

The counter resets on a successful real unlock. Deliberately, a wrong PIN typed into the
disguise keypad is saved as a normal expense, so failed attempts leave no visible trace.
An attacker therefore cannot tell whether a delay means "wrong PIN" or "the app is slow".

### Duress shred semantics

A duress unlock deletes the wrapped DEK and all salts first (crypto-shred), then clears
`records` and `files`. The decoy DEK and decoy entries exist **in memory only** and are
never persisted; after a reload the app is indistinguishable from a fresh install. This is
a deliberate simplification: a repeated duress login after reload is impossible because no
vault exists at all anymore.

### Setup copy

The PIN setup copy and duress behavior require review by a GBV/survivor-support expert
before real-world use, as the roadmap specifies.
