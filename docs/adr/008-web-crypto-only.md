# ADR-008: Web Crypto API only

- Status: Accepted
- Date: 2026-12-03

## Context

The vault, backup, and referral designs require authenticated encryption, key derivation, wrapping, hashing, and future asymmetric encryption without adding large or unaudited JavaScript crypto dependencies.

## Decision

Use the browser-native Web Crypto API exclusively for cryptographic operations, with `crypto.getRandomValues` as the only approved randomness source.

## Consequences

The app benefits from native, audited implementations and a smaller bundle. Web Crypto is asynchronous and low-level, so `@bruh/crypto` must provide a small tested API that prevents unsafe parameter choices.
