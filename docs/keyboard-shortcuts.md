# Keyboard Shortcuts

Defined in `src/utils/experience/keyboard-shortcuts.ts` as `MEETING_SHORTCUTS`.

| Key | Action |
|-----|--------|
| M | Toggle microphone |
| V | Toggle camera |
| S | Toggle screen share |
| C | Open chat sidebar |
| P | Open participants sidebar |
| R | Raise / lower hand |
| F | Toggle fullscreen |
| Esc | Close open dialog |
| ? | Open shortcut help |
| Ctrl+Shift+R | Toggle recording (host) |

## Hook

`useKeyboardShortcuts()` registers a window `keydown` listener. Disabled when focus is in inputs (except Esc).

## UI

- `ShortcutDialog` — modal help (`?`)
- Settings → Shortcuts tab — static reference

## Store

`shortcut.store.ts` — `helpOpen`, `enabled`.

Shortcuts are ignored when typing in `input`, `textarea`, or `contentEditable` elements.
