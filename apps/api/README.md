# @recipe-book/api

Next.js 16 API-only backend for Recipe Book. Handles recipe CRUD, search, and AI-powered recipe parsing. No web UI — the Expo mobile app is the sole frontend.

## API Routes

| Method | Path | Description | Auth |
|--------|------|-------------|------|
| `GET` | `/api/recipes` | List/search recipes | None |
| `POST` | `/api/recipes` | Create recipe | None |
| `GET` | `/api/recipes/[id]` | Get recipe with ingredients | None |
| `PUT` | `/api/recipes/[id]` | Update recipe | None |
| `DELETE` | `/api/recipes/[id]` | Delete recipe | None |
| `POST` | `/api/parse` | AI recipe parsing | `x-api-key` header |

### Search Parameters (GET /api/recipes)

| Param | Description |
|-------|-------------|
| `q` | Full-text search across title, description, and ingredient names |
| `mealType` | Filter: `breakfast`, `lunch`, `dinner`, `appetizer`, `side` |
| `category` | Filter: `food`, `drink` |

## Database

- **Neon Postgres** via `@neondatabase/serverless` (HTTP driver, edge-compatible)
- **Drizzle ORM** — schema defined in `src/db/schema.ts`
- Full-text search indexes + trigram similarity for ingredient deduplication

### DB Commands

```bash
pnpm --filter @recipe-book/api db:push      # Push schema to Neon
pnpm --filter @recipe-book/api db:studio    # Open Drizzle Studio
pnpm --filter @recipe-book/api db:generate  # Generate migrations
```

## AI Parsing

Recipes are parsed by an AI provider configured via the `AI_PROVIDER` env var:

- **Groq** (default) — uses Llama models, free tier available
- **Anthropic** — uses Claude

The provider interface is in `src/lib/ai/provider.ts`. The shared prompt template is in `src/lib/ai/parse-prompt.ts`.

## CORS

Cross-origin requests are handled by `src/proxy.ts` (Next.js 16 proxy convention). All `/api/*` routes return CORS headers allowing any origin.

## Scripts

| Command | Description |
|---------|-------------|
| `pnpm dev` | Start Next.js dev server |
| `pnpm build` | Production build |
| `pnpm start` | Start production server |
| `pnpm typecheck` | Run TypeScript type checking |
| `pnpm lint` | Run ESLint |
| `pnpm db:push` | Push schema changes to Neon |
| `pnpm db:studio` | Open Drizzle Studio |
| `pnpm db:generate` | Generate migration files |

## Environment Variables

Create `.env.local` in this directory:

```
DATABASE_URL=postgresql://...
AI_PROVIDER=groq
GROQ_API_KEY=gsk_...
API_SECRET_KEY=your-random-secret
```
