# Video Call Production Deploy (NearMeet MVP)

Deploy NearMeet for **NEAR wallet auth**, **multi-participant video**, and **live chat**. AI, blockchain, and enterprise features are optional and **off by default**.

## What you need

| Service | Required | Purpose |
|---------|----------|---------|
| [Supabase](https://supabase.com) PostgreSQL | Yes | Users, meetings, sessions |
| [LiveKit Cloud](https://cloud.livekit.io) | Yes | Video, audio, screen share, chat data channels |
| [Vercel](https://vercel.com) | Yes | Next.js hosting |
| NEAR wallet (testnet) | Yes | Sign-in (no contract deploy required for MVP) |
| Resend | No | Email invites only |
| OpenAI | No | AI features (disabled) |

## 1. LiveKit Cloud (required for video)

1. Create a project at [cloud.livekit.io](https://cloud.livekit.io).
2. Copy **API Key**, **API Secret**, and **WebSocket URL** (`wss://your-project.livekit.cloud`).
3. In LiveKit → **Settings → Webhooks**, add:
   ```
   https://YOUR-VERCEL-DOMAIN/api/webhooks/livekit
   ```
4. Copy the **webhook signing secret** into `LIVEKIT_WEBHOOK_SECRET`.

**Vercel env vars:**

```env
LIVEKIT_API_KEY=APIxxxxx
LIVEKIT_API_SECRET=xxxxxxxx
LIVEKIT_URL=https://your-project.livekit.cloud
NEXT_PUBLIC_LIVEKIT_URL=wss://your-project.livekit.cloud
LIVEKIT_WEBHOOK_SECRET=your-webhook-secret
```

Recording is optional. If disabled (`NEXT_PUBLIC_ENABLE_RECORDING=false`), placeholder S3 values are fine:

```env
LIVEKIT_RECORDING_BUCKET=unused
LIVEKIT_RECORDING_REGION=us-east-1
LIVEKIT_RECORDING_ACCESS_KEY=unused
LIVEKIT_RECORDING_SECRET_KEY=unused
```

### Local video testing (optional)

Run a dev LiveKit server:

```bash
docker run --rm -p 7880:7880 -p 7881:7881 livekit/livekit-server --dev --bind 0.0.0.0
```

Use `devkey` / `secret` and `ws://localhost:7880` in `.env` (already in `.env.example`).

## 2. Database (Supabase)

Use the **session pooler** (port 5432) for `DIRECT_URL` and **transaction pooler** (port 6543) for `DATABASE_URL` if your network is IPv4-only.

```env
DATABASE_URL=postgresql://postgres.PROJECT_REF:PASSWORD@aws-0-REGION.pooler.supabase.com:6543/postgres?pgbouncer=true&connection_limit=1&sslmode=require
DIRECT_URL=postgresql://postgres.PROJECT_REF:PASSWORD@aws-0-REGION.pooler.supabase.com:5432/postgres?sslmode=require
```

After first deploy, run migrations once (locally with production `DIRECT_URL`):

```bash
pnpm db:migrate:deploy
```

## 3. Auth (NEAR wallet)

```env
JWT_SECRET=generate-a-random-string-at-least-32-characters
JWT_EXPIRES_IN=7d
NEXT_PUBLIC_APP_URL=https://your-app.vercel.app
NEXT_PUBLIC_NEAR_NETWORK=testnet
```

No smart contract is required for basic sign-in. Keep:

```env
NEXT_PUBLIC_ENABLE_SMART_CONTRACT=false
```

## 4. Video-first feature flags

```env
AI_ENABLED=false
NEXT_PUBLIC_ENABLE_AI=false
NEXT_PUBLIC_ENABLE_ENTERPRISE=false
NEXT_PUBLIC_ENABLE_SMART_CONTRACT=false
NEXT_PUBLIC_ENABLE_RECORDING=false
NEXT_PUBLIC_ENABLE_WAITING_ROOM=true
NEXT_PUBLIC_ENABLE_EMAIL_INVITES=false
```

## 5. Deploy to Vercel

1. Push repo to GitHub and import in Vercel.
2. Set **all** env vars from `.env.production.example` (filled in).
3. Set `SKIP_ENV_VALIDATION=false` in production.
4. Deploy. Build runs `prisma generate && next build`.

## 6. Smoke test checklist

1. `GET https://your-app.vercel.app/api/health` → 200
2. Open app → **Connect NEAR wallet** → sign message → land on dashboard
3. **Create meeting** → enter room → allow camera/mic
4. Open **second browser/incognito** → **Join** with meeting ID → both see video
5. Open meeting **Chat** tab → send messages → both receive
6. Add 3+ participants to confirm multi-user grid (LiveKit plan limits apply)

## Participant limits

- Default room cap in code: **100** participants (`src/lib/livekit/config.ts`)
- Meeting templates support up to **1000** when creating meetings
- LiveKit Cloud free tier has concurrent participant limits — upgrade plan for large events

## Troubleshooting

| Issue | Fix |
|-------|-----|
| Video never connects | `NEXT_PUBLIC_LIVEKIT_URL` must be `wss://`, not `ws://localhost` on Vercel |
| Token error | Check `LIVEKIT_API_KEY` / `LIVEKIT_API_SECRET` match LiveKit project |
| Auth fails after deploy | `JWT_SECRET` must be set; `NEXT_PUBLIC_APP_URL` must match Vercel URL |
| DB errors | Verify pooler URLs; run `pnpm db:migrate:deploy` |
| Chat not working | Chat uses LiveKit data channels — fix video connection first |

## Re-enable AI later

```env
AI_ENABLED=true
NEXT_PUBLIC_ENABLE_AI=true
OPENAI_API_KEY=sk-...
```
