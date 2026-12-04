# Design system foundation

This document records the Phase 3 design tokens, typography, theming rules, component inventory, and trauma-informed UI rules. The implementation lives in `packages/ui` and is previewed at `/dev/ui` during development.

> Token definitions are the source of truth in `packages/ui/src/styles/globals.css`. Do not copy raw color values into components.

## Principles

1. Calm, warm, low-saturation visual language.
2. Semantic tokens only; no hard-coded colors in components.
3. Large touch targets and low-literacy navigation patterns.
4. Light and dark themes are equally supported.
5. Reduced motion is respected globally.
6. The interface must never use fear, blame, sirens, flashing, or alarm-oriented visual treatment.

## Color tokens

| Token                    | Light value             | Dark value              | Use                                       |
| ------------------------ | ----------------------- | ----------------------- | ----------------------------------------- |
| `background`             | `oklch(0.985 0.008 85)` | `oklch(0.18 0.01 260)`  | App/page background                       |
| `foreground`             | `oklch(0.25 0.02 60)`   | `oklch(0.93 0.01 85)`   | Primary text                              |
| `card`                   | `oklch(1 0 0)`          | `oklch(0.22 0.01 260)`  | Cards, panels, inputs                     |
| `card-foreground`        | inherits `foreground`   | inherits `foreground`   | Text on cards                             |
| `popover`                | `oklch(1 0 0)`          | `oklch(0.22 0.01 260)`  | Future overlays/popovers                  |
| `popover-foreground`     | inherits `foreground`   | inherits `foreground`   | Text in overlays                          |
| `muted`                  | `oklch(0.95 0.01 85)`   | `oklch(0.26 0.01 260)`  | Quiet surfaces, skeletons, inactive steps |
| `muted-foreground`       | `oklch(0.48 0.02 60)`   | `oklch(0.7 0.01 85)`    | Secondary/helper text                     |
| `primary`                | `oklch(0.45 0.08 200)`  | `oklch(0.72 0.08 200)`  | Primary actions and active states         |
| `primary-foreground`     | `oklch(0.98 0 0)`       | `oklch(0.18 0.01 260)`  | Text/icons on primary                     |
| `secondary`              | `oklch(0.93 0.02 85)`   | `oklch(0.28 0.015 260)` | Secondary actions                         |
| `secondary-foreground`   | inherits `foreground`   | inherits `foreground`   | Text/icons on secondary                   |
| `accent`                 | `oklch(0.9 0.04 160)`   | `oklch(0.3 0.03 160)`   | Subtle highlight/hover surfaces           |
| `accent-foreground`      | inherits `foreground`   | inherits `foreground`   | Text/icons on accent                      |
| `destructive`            | `oklch(0.55 0.18 25)`   | `oklch(0.65 0.17 25)`   | Destructive actions only                  |
| `destructive-foreground` | `oklch(0.98 0 0)`       | `oklch(0.18 0.01 260)`  | Text/icons on destructive                 |
| `success`                | `oklch(0.52 0.12 150)`  | `oklch(0.68 0.12 150)`  | Completed/positive status                 |
| `success-foreground`     | `oklch(0.98 0 0)`       | `oklch(0.18 0.01 260)`  | Text/icons on success                     |
| `warning`                | `oklch(0.75 0.14 80)`   | `oklch(0.78 0.13 80)`   | Non-alarming caution/status               |
| `warning-foreground`     | `oklch(0.24 0.02 60)`   | `oklch(0.18 0.01 260)`  | Text/icons on warning                     |
| `exit`                   | `oklch(0.3 0.03 260)`   | `oklch(0.95 0.01 85)`   | Quick Exit only                           |
| `exit-foreground`        | `oklch(0.99 0 0)`       | `oklch(0.18 0.01 260)`  | Text/icons on Quick Exit                  |
| `border`                 | `oklch(0.9 0.01 85)`    | `oklch(0.3 0.01 260)`   | Borders and separators                    |
| `input`                  | `oklch(0.9 0.01 85)`    | `oklch(0.32 0.01 260)`  | Input borders/inactive controls           |
| `ring`                   | `oklch(0.45 0.08 200)`  | `oklch(0.72 0.08 200)`  | Focus rings                               |

Contrast expectations:

- Normal text/background pairs must meet WCAG AA contrast of at least 4.5:1.
- Large text and essential icons must meet at least 3:1, but prefer 4.5:1.
- The `exit`/`exit-foreground` pair must meet at least 7:1.
- Any token adjustment must include a light-mode and dark-mode contrast review before merge.

Programmatic contrast review for the current token pairs:

| Pair                               | Light contrast | Dark contrast |
| ---------------------------------- | -------------- | ------------- |
| foreground/background              | 15.38:1        | 15.30:1       |
| foreground/card                    | 16.05:1        | 14.09:1       |
| muted-foreground/card              | 6.57:1         | 6.48:1        |
| muted-foreground/muted             | 5.68:1         | 5.81:1        |
| primary-foreground/primary         | 6.76:1         | 7.83:1        |
| foreground/secondary               | 13.06:1        | 11.87:1       |
| foreground/accent                  | 12.09:1        | 10.95:1       |
| destructive-foreground/destructive | 5.02:1         | 5.37:1        |
| success-foreground/success         | 4.92:1         | 6.86:1        |
| warning-foreground/warning         | 7.31:1         | 9.28:1        |
| exit-foreground/exit               | 13.25:1        | 16.25:1       |

## Typography

- Latin UI font: **Noto Sans**, self-hosted from `apps/web/src/app/fonts/noto-sans-latin.woff2`.
- Ethiopic UI font: **Noto Sans Ethiopic**, self-hosted from `apps/web/src/app/fonts/noto-sans-ethiopic.woff2`.
- Fonts are loaded through `next/font/local` in `apps/web/src/app/layout.tsx` and exposed as `--font-latin` and `--font-ethiopic`. The SIL Open Font License text is committed beside them at `apps/web/src/app/fonts/OFL.txt`.
- Base font size is 16 px.
- Do not use text smaller than 14 px for meaningful secondary content.
- `:lang(am)` and `:lang(ti)` use the Ethiopic font first and have line-height 1.7.

## Spacing, radius, and touch targets

- Use Tailwind's standard 4 px spacing scale.
- Default card/button radius is `rounded-lg`, mapped to `--radius` (`0.75rem`).
- Icon-only buttons may use `rounded-lg` or `rounded-full` depending on the control pattern.
- Every interactive element must be at least 48×48 px. Use the `.tap` utility or an equivalent `min-h-12 min-w-12` size.
- Primary actions use icon plus short label wherever possible.
- Keep one primary action per screen.

## Motion

- Motion must be subtle and optional.
- Global CSS disables animation and transitions when `prefers-reduced-motion: reduce` is active.
- No flashing, shaking, sirens, countdown animations, or attention-seeking motion.

## Themes

- Theme handling uses `next-themes` with `attribute="class"`, `defaultTheme="system"`, `enableSystem`, `disableTransitionOnChange`, and neutral storage key `bn-theme`.
- Theme state must not use sensitive storage keys.
- The root HTML element uses `suppressHydrationWarning` because `next-themes` may update the class before hydration.
- `viewport.themeColor` in the root layout mirrors the light/dark background colors for browser UI chrome. This is the only documented place where color literals duplicate token values because static metadata cannot read runtime CSS variables.

## Component inventory

The primitive set is implemented in `@bruh/ui` in shadcn style. Dialog, sheet, scroll area, tooltip, and form use Radix primitives; drawer uses Vaul; toast notifications use Sonner.

### Primitives

| Component    | When to use                                                    |
| ------------ | -------------------------------------------------------------- |
| `Button`     | Actions; use variant and size instead of custom button styling |
| `Input`      | Single-line text/numeric input                                 |
| `Textarea`   | Long-form text input                                           |
| `Label`      | Accessible labels for form controls                            |
| `Select`     | Small finite choice lists                                      |
| `Checkbox`   | Independent yes/no choices                                     |
| `RadioGroup` | Mutually exclusive choices                                     |
| `Switch`     | Immediate binary preference toggles                            |
| `Card`       | Grouped content surfaces                                       |
| `Badge`      | Short status/category metadata                                 |
| `Skeleton`   | Loading placeholders with calm motion                          |
| `Separator`  | Visual grouping/dividing                                       |
| `Progress`   | Linear completion/status                                       |
| `Tabs`       | Small local sets of mutually exclusive panels                  |
| `Dialog`     | Focused modal decisions or explanations                        |
| `Sheet`      | Side panels for secondary navigation/actions                   |
| `Drawer`     | Mobile-first bottom panels                                     |
| `ScrollArea` | Bounded scrolling regions with consistent scrollbars           |
| `Tooltip`    | Short supplemental helper text on hover/focus                  |
| `Toaster`    | Non-blocking feedback notifications through Sonner             |
| `Form`       | React Hook Form wiring with accessible labels/messages         |

### Composite components

| Component          | When to use                                                                |
| ------------------ | -------------------------------------------------------------------------- |
| `PinPad`           | Numeric entry in the disguise surface; never label it as a PIN pad visibly |
| `QuickExitButton`  | Quick Exit visual control only; behavior belongs to the future exit module |
| `PageHeader`       | Screen title, description, back affordance, and actions                    |
| `IconAction`       | Low-literacy menu/action tiles with icon plus label                        |
| `ResourceCard`     | Verified support resource display with call/copy actions                   |
| `EmptyState`       | Calm explanation when a list or feature has no content                     |
| `ListItem`         | Consistent row layout for entries/resources/settings                       |
| `StepDots`         | Wizard progress, especially triage                                         |
| `ConfirmDialog`    | Destructive or consequential confirmation flows                            |
| `LanguageSwitcher` | Locale selection control wired to the app locale provider in Phase 4       |
| `ThemeToggle`      | Light/dark/system selection                                                |

## Do / don't rules

Do:

- Use `@bruh/ui` components before creating new UI.
- Use semantic utilities such as `bg-card`, `text-muted-foreground`, `border-border`, and `bg-exit`.
- Check light and dark themes before merging UI work.
- Keep copy calm, direct, non-judgemental, and survivor-centred.
- Use icon plus label for primary actions.
- Preserve a visible Quick Exit pattern on sensitive screens once feature modules exist.

Don't:

- Do not use raw hex/rgb/hsl/oklch values in components.
- Do not use arbitrary Tailwind colors such as `bg-[#fff]` or palette utilities such as `bg-stone-200` in product UI.
- Do not use red except for destructive actions.
- Do not use flashing, auto-playing, or alarm-like UI.
- Do not add third-party scripts, fonts, analytics, or CDN assets.
- Do not expose sensitive wording in the disguise screen, metadata, or neutral storage keys.

## Kitchen sink

The development-only kitchen sink is available at `/dev/ui` when `NODE_ENV` is not production. It renders tokens, typography samples, form primitives, overlay and utility primitives, feedback primitives, composite components, the keypad, theme switching, and the language-switching shell.

Current kitchen-sink screenshots, captured at a 390 px mobile viewport:

- Light theme: ![Light theme kitchen sink](screenshots/phase3/kitchen-sink-light.png)
- Dark theme: ![Dark theme kitchen sink](screenshots/phase3/kitchen-sink-dark.png)
- Amharic font sample review: pending native-speaker review
- Afaan Oromoo copy review: pending native-speaker review

## Remaining Phase 3 gaps

The current implementation is the initial foundation. Still pending before final Phase 3 sign-off:

- Native-speaker review of Amharic and Afaan Oromoo sample copy.
- Final design approval from the UI/UX owner.
