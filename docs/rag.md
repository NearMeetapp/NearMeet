# Retrieval-Augmented Generation (RAG)

NearMeet Copilot uses RAG to ground AI responses in organizational knowledge.

## Pipeline

1. **Index** — Meeting summaries, transcripts, action items → `KnowledgeChunk`
2. **Embed** — Chunks embedded via provider abstraction (mock default, OpenAI-ready)
3. **Store** — Vectors stored in PostgreSQL JSON (pgvector-ready)
4. **Retrieve** — Cosine similarity search with keyword fallback
5. **Rank** — Type-boosted ranking + deduplication
6. **Generate** — Context injected into copilot response

## Scopes

- `organization` — Full org knowledge
- `meeting` — Single meeting filter
- `project` — Project-scoped
- `workspace` — Workspace-scoped
- `team` — Team-scoped

## Vector Providers

| Provider | Status |
|----------|--------|
| Mock (hash-based) | Default |
| PostgreSQL JSON | Default store |
| pgvector | Future (swap store) |
| Pinecone / Weaviate / Qdrant | Interface ready |

## Configuration

Embedding and vector store factories: `src/lib/copilot/vector/factory.ts`

## Indexing

```typescript
POST /api/copilot/knowledge
{ "organizationId": "...", "meetingId": "..." }
```

Or server action: `indexMeetingKnowledgeAction`
