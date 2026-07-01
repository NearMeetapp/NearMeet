# Accessibility (Meeting Room)

## Implemented

- **Skip link** — "Skip to meeting content" in `ExperienceProvider`
- **ARIA** — toolbars, dialogs, live regions (`aria-live`), recording status
- **Keyboard** — full shortcut map via `useKeyboardShortcuts`
- **Focus** — Radix dialogs trap focus; Esc closes settings and shortcut help
- **Reduced motion** — `settings.reduceMotion` → `data-reduce-motion` on provider
- **High contrast** — `settings.highContrast` → `contrast-more` class
- **Screen reader** — sr-only loading text, labeled controls on footer/settings

## Settings

`AccessibilitySettings` tab: reduce motion, high contrast, captions toggle (placeholder).

## Captions

`CaptionOverlay` shows placeholder text when captions enabled — no AI yet.

## Testing

See `tests/unit/experience.test.ts` for store-level coverage. Manual: Tab through footer, open settings, verify focus trap and Esc.
