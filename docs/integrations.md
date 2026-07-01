# Integrations

Architecture for connecting external services.

## Supported Providers

GitHub, GitLab, Jira, Linear, Notion, Slack, Discord, Google Drive, Dropbox, OneDrive, Google Calendar, Outlook, Zoom Import, Teams Import, Asana, Trello, Figma, Miro, Zapier, Make.com, n8n, Generic Webhooks

## Connection Flow

1. Browse integrations at `/dashboard/developer/integrations`
2. Connect → stores `IntegrationConnection`
3. Sync service updates `lastSyncAt`

## Status Page

Each connection tracks: `CONNECTED`, `DISCONNECTED`, `ERROR`, `SYNCING`
