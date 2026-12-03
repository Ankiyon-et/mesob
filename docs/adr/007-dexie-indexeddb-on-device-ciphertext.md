# ADR-007: Dexie/IndexedDB for on-device ciphertext

- Status: Accepted
- Date: 2026-12-03

## Context

The evidence vault must work offline and store encrypted text plus potentially large photo and audio blobs on the device.

## Decision

Use Dexie as the IndexedDB access layer for encrypted vault records and encrypted binary blobs.

## Consequences

Dexie provides asynchronous indexed queries and practical blob handling in browsers. IndexedDB must only contain ciphertext and non-sensitive metadata required for storage operation. Schema and store names must remain neutral.
