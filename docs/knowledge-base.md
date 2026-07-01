# Knowledge Base

Organizational memory layer for NearMeet Copilot.

## Stored Content

- Meeting summaries
- Transcripts
- Action items
- Decisions, risks, topics
- Project and workspace metadata

## Models

- `KnowledgeSource` — Indexed source (meeting, project, etc.)
- `KnowledgeChunk` — Searchable text segment
- `KnowledgeEmbedding` — Vector representation
- `KnowledgeRelation` — Graph edges between entities

## Memory Browser

Dashboard → Copilot → Knowledge → Memory Browser shows indexed sources and chunk counts.

## Timeline

Chronological view of knowledge chunks across the organization.

## Retention

Respects organization retention policies (Step 16). Future: automatic re-indexing on meeting end.
