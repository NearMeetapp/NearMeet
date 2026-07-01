# Scaling

## Horizontal Scaling

Kubernetes HPA scales on CPU (70%) and memory (80%) thresholds.

```yaml
autoscaling:
  minReplicas: 3
  maxReplicas: 20
```

## Vertical Scaling

Adjust resource requests/limits in `helm/nearmeet/values.yaml`.

## Database

- Index optimization on high-traffic tables
- Read replicas for analytics queries
- Slow query logging via `DB_SLOW_QUERY_MS`

## Cache

- Redis for shared cache across replicas
- Namespace TTLs tuned per data type

## Queues

- Scale workers independently of web pods
- Priority queues prevent starvation

## CDN / Edge

Geo routing via `selectNearestRegion()` routes users to closest active region.

## Performance

- Partial prerendering (Next.js 15)
- Image optimization via `sharp`
- Bundle splitting and lazy loading (existing Next.js config)
- Response compression at ingress

## Metrics

Monitor queue depth, cache hit ratio, and p99 latency via Platform Operations dashboard.
