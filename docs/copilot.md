# NearMeet AI Copilot

Enterprise AI assistant with organizational memory, tool calling, and permission-aware retrieval.

## Architecture

```
Copilot UI → hooks → /api/copilot/* → actions → services → vector/RAG → PostgreSQL
```

## Capabilities

- ChatGPT-style conversation interface
- Organization-scoped knowledge search
- Meeting, project, workspace, and team context
- Automatic tool selection (meetings, tasks, analytics)
- Citation-backed responses
- Audit logging for every AI operation

## Routes

| Route | Purpose |
|-------|---------|
| `/dashboard/copilot` | Main chat |
| `/dashboard/copilot/knowledge` | Knowledge explorer |
| `/dashboard/copilot/workflows` | Workflow automation |
| `/dashboard/copilot/graph` | Entity graph viewer |
| `/dashboard/copilot/history` | Conversation history |

## API

- `POST /api/copilot/chat` — Send message
- `POST /api/copilot/search` — Knowledge search
- `GET /api/copilot/conversations` — List conversations
- `GET/POST /api/copilot/knowledge` — Sources & indexing
- `GET/POST /api/copilot/workflows` — Workflow management
- `GET /api/copilot/graph` — Entity graph
- `GET /api/copilot/tools` — Available tools

## Security

- Requires `ai.use` permission
- Organization tenant isolation on all queries
- Prompt input sanitization
- Sensitive output filtering
- Organization audit log entries

## Related Docs

- [RAG](./rag.md)
- [Knowledge Base](./knowledge-base.md)
- [AI Chat](./ai-chat.md)
- [Workflows](./workflows.md)
