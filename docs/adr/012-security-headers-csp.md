# ADR-012: Security headers and pragmatic CSP

- Status: Accepted
- Date: 2026-12-04

## Context

The survivor app must not leak information through referrer headers, must not be embeddable in other sites, and should minimize the impact of any injected markup. At the same time, Next.js 16 and `next-themes` rely on inline bootstrap scripts, and a nonce-based Content Security Policy requires fully dynamic rendering of every page.

## Decision

Apply security headers to all routes in `apps/web/next.config.ts`:

- `Content-Security-Policy` locked to `'self'` for scripts, styles, fonts, connections, workers, and the manifest, with `blob:`/`data:` only for images and media, plus `frame-ancestors 'none'`, `base-uri 'self'`, and `form-action 'self'`.
- `script-src` and `style-src` include `'unsafe-inline'` because Next.js inline bootstrap/theme scripts require it and no third-party origins are allowed. This is the pragmatic hackathon choice the roadmap anticipated: with zero third-party script origins, the residual XSS surface is limited to injecting inline script into our own rendered HTML, which React escaping already heavily mitigates.
- `Referrer-Policy: no-referrer`, `X-Content-Type-Options: nosniff`, and a restrictive `Permissions-Policy` (`camera=(self), microphone=(self), geolocation=()`).

## Consequences

No external origin can receive script, style, font, or network traffic from the app, which also protects the disguise: no third-party requests reveal usage. If a future phase needs stricter injection defense, the next step is a nonce-based CSP with dynamic rendering, which is a larger architectural change and was explicitly deferred.
