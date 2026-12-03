# ADR-004: Tailwind CSS v4, shadcn/ui, tokens, and next-themes

- Status: Accepted
- Date: 2026-12-03

## Context

The app needs consistent accessible components, light/dark themes, low-literacy-friendly UI patterns, and strict control over colors because the product is safety-sensitive.

## Decision

Use Tailwind CSS v4 with shadcn/ui/Radix primitives, semantic CSS-variable design tokens, and `next-themes` for light/dark/system theme handling.

## Consequences

The team owns component code and can enforce token-only styling. Theme behavior is consistent across the app. Contributors must avoid raw color values and use the shared `@bruh/ui` package instead of creating one-off components.
