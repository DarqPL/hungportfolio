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

`/status` shows live health for the deployed projects. It is powered by `GET /api/status`, which
probes each project's public URL server-side, and reads Bot Lịch Âm & Nhắc Giỗ's Gatus checks
(falling back to its `/actuator/health` endpoint when the status API is unavailable). Health targets
and status notes live in `src/data/projects.ts`; the probe logic is in `src/lib/health.ts`.

## Configuration

Set `SITE_URL` (for example `https://anhhung.cv`) in the deployment environment. It defaults to `https://anhhung.cv` when unset.
