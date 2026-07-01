# Meeting Settings

NearMeet persists meeting preferences locally via `settings.store.ts` (Zustand + `persist` middleware, key `nearmeet-settings-prefs`).

## Opening settings

- Footer **Settings** button
- Programmatic: `useMeetingSettings().openSettings(tab?)`

## Tabs

| Tab | Component | Purpose |
|-----|-----------|---------|
| General | Overview + host recording | Preferences summary, recording controls |
| Video | `VideoSettings` | Camera preview, mirror, HD, quality, FPS |
| Audio | `AudioSettings` | Mic/speaker, suppression, volumes, tests |
| Devices | `DeviceSettings` | Hot-plug status, device selector |
| Appearance | Theme selector | system / light / dark |
| Notifications | Toggles | Meeting and recording toasts |
| Accessibility | `AccessibilitySettings` | Reduce motion, contrast, captions |
| Shortcuts | `ShortcutSettings` | Reference list |
| Connection | `NetworkPanel` | Latency, packet loss, ICE |
| About Meeting | `MeetingAbout` | Title, code, SID, wallet |

## Persistence

Only preference fields are persisted (not dialog open state). Mirror/HD sync to `media.store` when changed from settings.

## Hooks

- `useMeetingSettings()` — open/close, tab, patch, sync mirror/HD

See `src/components/meeting/experience/settings/`.
