# Entity Graph

Knowledge graph connecting people, meetings, topics, and projects.

## Entity Types

- PERSON, MEETING, TOPIC, PROJECT
- ORGANIZATION, DEPARTMENT, TECHNOLOGY, COMPANY, REPOSITORY

## Relationship Types

- PARTICIPATED_IN, DISCUSSED, BELONGS_TO, OWNS, MENTIONED_IN, RELATED_TO

## Extraction

Entity extraction runs when indexing a meeting:

```bash
GET /api/copilot/entities?organizationId=...&meetingId=...
```

## Visualization

Dashboard → Copilot → Entity Graph shows nodes and edges.

## API

```bash
GET /api/copilot/graph?organizationId=...
GET /api/copilot/graph?organizationId=...&entityType=MEETING&entityId=...
```
