# Release Notes — vX.Y.Z

**Release date:** YYYY-MM-DD  
**Git commit:** `<sha>`  
**Environment:** production | staging

## Summary

Brief description of this release (1–2 sentences).

## Highlights

- Feature or fix 1
- Feature or fix 2
- Feature or fix 3

## Breaking Changes

- None | List breaking changes

## Migration Notes

```bash
pnpm db:migrate:deploy
```

## Configuration Changes

| Variable | Change | Required Action |
|----------|--------|-----------------|
| `EXAMPLE_VAR` | Added | Set in production secrets |

## Verification

- [ ] CI passed
- [ ] Staging smoke tested
- [ ] `/api/health/ready` returns 200
- [ ] Production checklist completed

## Rollback

Previous version: `vX.Y.(Z-1)`  
Rollback command: _document platform-specific rollback_

## Contributors

- @username
