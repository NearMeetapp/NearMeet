# Plugins

Plugin SDK architecture for extending NearMeet.

## Lifecycle

Install → Enable → Disable → Update → Remove

## Manifest

```json
{
  "version": "1.0",
  "permissions": ["read:meetings"],
  "hooks": ["meeting.ended"]
}
```

## Models

- `Plugin` — plugin definition
- `PluginVersion` — versioned releases
- `PluginInstallation` — org-level install state

## Sandbox

Plugins run with declared permissions only. Settings stored in `settingsJson`.
