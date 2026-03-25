# Recipe Book

A personal recipe manager that captures recipes from any source (URLs, Instagram, photos, manual entry), parses them with AI, and provides search/filter functionality. Built as a monorepo with an API-only backend and an Expo mobile app.

## Tech Stack

| Layer | Tool |
|-------|------|
| Monorepo | Turborepo + pnpm workspaces |
| API | Next.js 16 (App Router, API routes only) |
| Mobile | Expo SDK 55 + Expo Router |
| Database | Neon (Postgres) with full-text search, pg_trgm |
| ORM | Drizzle ORM + drizzle-kit |
| AI Parsing | Groq (Llama 3), swappable to Anthropic (Claude) |
| Deployment | Vercel (API), EAS Build (mobile) |

## Monorepo Structure

```
apps/
  api/               — Next.js 16 API-only backend
  mobile/            — Expo React Native app
packages/
  shared/            — Shared types, constants, typed API client
  typescript-config/ — Shared tsconfig bases
  eslint-config/     — Shared ESLint config
```

## Prerequisites

- Node.js 20+
- [pnpm](https://pnpm.io) 10+
- A [Neon](https://neon.tech) database
- A [Groq](https://console.groq.com) API key (free tier)
- (Optional) [EAS CLI](https://docs.expo.dev/build/introduction/) for building the mobile app

## Getting Started

1. Install dependencies:
   ```bash
   pnpm install
   ```

2. Create `apps/api/.env.local` with your credentials:
   ```
   DATABASE_URL=postgresql://...
   AI_PROVIDER=groq
   GROQ_API_KEY=gsk_...
   API_SECRET_KEY=your-random-secret
   ```

3. Push the database schema:
   ```bash
   pnpm --filter @recipe-book/api db:push
   ```

4. Create search indexes (run once in Neon SQL editor):
   ```
   See apps/api/src/db/seed-search-indexes.sql
   ```

5. Start development:
   ```bash
   pnpm dev
   ```
   This starts both the API and Expo dev server in Turbo's interactive TUI. Use arrow keys to switch between outputs.

## Scripts

| Command | Description |
|---------|-------------|
| `pnpm dev` | Start API + Expo in interactive TUI |
| `pnpm build` | Build all packages |
| `pnpm lint` | Lint all packages |
| `pnpm typecheck` | Typecheck all packages |
| `pnpm --filter @recipe-book/api dev` | Start just the API |
| `pnpm --filter @recipe-book/mobile dev` | Start just the Expo app |
| `pnpm --filter @recipe-book/api db:push` | Push schema changes |
| `pnpm --filter @recipe-book/api db:studio` | Open Drizzle Studio |

## Recipe Sources

- **Web URLs** — scrapes HTML, extracts JSON-LD structured data, falls back to stripping HTML
- **Instagram** — extracts post caption from embedded JSON or og:meta tags, pulls thumbnail
- **Photos** — sends base64-encoded image to vision model for parsing
- **Manual** — paste or type recipe text directly

## Environment Variables

### API (`apps/api/.env.local`)

| Variable | Description |
|----------|-------------|
| `DATABASE_URL` | Neon Postgres connection string |
| `AI_PROVIDER` | `groq` or `anthropic` |
| `GROQ_API_KEY` | Groq API key (if using Groq) |
| `ANTHROPIC_API_KEY` | Anthropic API key (if using Claude) |
| `API_SECRET_KEY` | Secret for `/api/parse` authentication |

### Mobile (`apps/mobile/.env.local`)

| Variable | Description |
|----------|-------------|
| `EXPO_PUBLIC_API_URL` | Backend URL (defaults to `http://localhost:3000`) |
| `EXPO_PUBLIC_API_KEY` | API key matching `API_SECRET_KEY` |

## Deployment

### API (Vercel)

Deploy to Vercel with root directory set to `apps/api`. Vercel auto-detects the Turborepo setup. Set the environment variables listed above.

### Mobile (EAS Build)

```bash
# Install on your iPhone via ad-hoc distribution
eas build --platform ios --profile preview

# Or build for App Store
eas build --platform ios --profile production
eas submit --platform ios
```

Set `EXPO_PUBLIC_API_URL` and `EXPO_PUBLIC_API_KEY` in EAS secrets pointing to your production API URL.
