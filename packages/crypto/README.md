# `@bruh/crypto`

Web Crypto helpers for the vault and referral flows. Constants are `PBKDF2_ITERATIONS = 600_000`, `SALT_BYTES = 16`, and `IV_BYTES = 12`.

## Hash-chain limitation

The unkeyed vault `chainHash` proves internal consistency only. It does not prove completeness, authenticity, or absence of rollback unless the latest chain head has been independently preserved through an export or backup stored elsewhere. `verifyChain(envelopes, expectedChainHead)` accepts that preserved head so truncation/rollback checks can fail instead of passing vacuously. Do not present chain verification as legal proof or cryptographic authenticity.

## Device performance spike required

Before these constants are treated as locked, measure PBKDF2 unlock latency, photo-sized blob encryption, and IndexedDB persistence on a low-end Android target device. Record the measurements in an ADR; do not silently weaken the KDF if latency is poor.
