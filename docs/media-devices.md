# Media Devices

Device selection and hot-plug detection for cameras, microphones, and speakers.

## Architecture

- **Store:** `device.store.ts` — selected IDs (persisted), device lists, enable flags
- **Hook:** `useMediaDevices()` / `useMediaDevicesManager()` — LiveKit device enumeration + switching

## Features

| Feature | Implementation |
|---------|----------------|
| Camera / mic / speaker lists | `navigator.mediaDevices` + LiveKit `useMediaDevices` |
| Hot plug | `devicechange` listener |
| Refresh | `refreshDevices()` requests permission then re-enumerates |
| Persistence | Zustand `persist` for selected device IDs |
| Preview | `CameraPreview` local track attach |

## UI

`DeviceSelector` provides dropdowns for each device class. Speaker output selection is stored for future audio routing (browser-dependent).

## Integration

Selected camera/mic IDs are passed to `useTrackToggle` capture options when toggling media.
