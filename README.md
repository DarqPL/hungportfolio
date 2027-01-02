# hungportfolio

Personal developer portfolio for Huynh Anh Hung / DarqPL.

Built with Next.js, Tailwind CSS, MDX, and shadcn/ui. The site is data-driven so projects, stack, experience, education, and notes can be updated from `src/data` without rewriting page components.

## Development

```bash
npm install
npm run dev
```

## Scripts

- `npm run dev` starts the local development server.
- `npm run build` creates a production build.
- `npm run lint` runs ESLint.
- `npm run typecheck` runs TypeScript without emitting files.

## Health dashboard

`/status` shows live health for the deployed projects and is powered by `GET /api/status`.
Health targets and status notes live in `src/data/projects.ts`; the probe logic is in
`src/lib/health.ts`.

- **Bot Lịch Âm & Nhắc Giỗ** reads its Gatus checks (health, landing page, PostgreSQL, TLS) and
  falls back to `/actuator/health` when the status API is unavailable.
- **LearnE** checks the Vercel frontend and its backend `GET https://api.connection-app.online/health`
  (`{"status":"ok"}`).
- **ConnectionApp** checks the Vercel frontend and a public backend endpoint that also touches the
  database (`GET https://connection-app.online/api/users/username/check?username=healthprobe`).
- **DeFi Banking** probes its Vercel frontend. **D4C Clothing Shop** has no public deployment.

Requests (`GET /api/status?refresh=1` forces a live probe) are cached with a 60 second fresh window.
Snapshots older than that are served immediately and refreshed in the background; snapshots older
than 10 minutes are re-probed before responding.

### Optional Redis cache

Without configuration the status snapshot is cached in memory per server instance, which still
works everywhere. For a shared cache across serverless instances, set **one** of:

- `UPSTASH_REDIS_REST_URL` + `UPSTASH_REDIS_REST_TOKEN` (Upstash Redis REST, also reads
  `KV_REST_API_URL` + `KV_REST_API_TOKEN` for Vercel KV-style variables)
- `REDIS_URL` (any Redis connection URL, e.g. `rediss://default:...@host:6379`; `KV_URL` also works)

If Redis is unreachable, the dashboard falls back to the in-memory cache and live probes, so status
keeps working.

## Configuration

Set `SITE_URL` (for example `https://anhhung.cv`) in the deployment environment. It defaults to `https://anhhung.cv` when unset.
