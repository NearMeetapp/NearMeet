# Kubernetes Deployment

Helm chart at `helm/nearmeet/`.

## Install

```bash
helm install nearmeet ./helm/nearmeet \
  --set image.tag=0.1.0 \
  --set ingress.hosts[0].host=app.nearmeet.cloud
```

## Resources

| Template | Purpose |
|----------|---------|
| `deployment.yaml` | App pods with probes |
| `service.yaml` | ClusterIP service |
| `ingress.yaml` | External routing |
| `hpa.yaml` | Horizontal Pod Autoscaler |
| `configmap.yaml` | Non-secret env vars |
| `pdb.yaml` | Pod Disruption Budget |
| `networkpolicy.yaml` | Ingress network policy |

## Deployment Strategies

Configure in `values.yaml`:

- `RollingUpdate` (default)
- Blue-green: deploy second deployment, switch service selector
- Canary: set `canary.enabled: true`, `canary.weight: 10`

## Secrets

Create Kubernetes secret for `JWT_SECRET`, `DATABASE_URL`, API keys. Reference in deployment via `secretRef`.

## Health Probes

- Liveness: `/api/health/live`
- Readiness: `/api/health/ready`

## Scaling

HPA targets 70% CPU, 80% memory. Adjust in `values.yaml`.

## Local Dev

```bash
docker-compose -f docker-compose.dev.yml up
```

Add Redis service for distributed cache testing.
