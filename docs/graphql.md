# GraphQL API

POST `/api/v1/graphql`

## Schema

GET `/api/v1/graphql` returns schema SDL.

## Example

```graphql
query {
  organizations { id name slug }
  meetings(organizationId: "...") { id code name status }
}
```

## Subscriptions

Placeholder — architecture ready for WebSocket subscriptions.

## Authorization

Same Bearer token as REST. Tenant isolation enforced via organization context on the API key or OAuth token.
