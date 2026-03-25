# @recipe-book/api — Agent Guidelines

## Next.js 16 Warning

This is NOT the Next.js you know. This version has breaking changes — APIs, conventions, and file structure may differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.

## Architecture

- This is an **API-only** backend — no pages, no components, no web UI. `src/app/layout.tsx` is a minimal shell that only renders `{children}`.
- CORS is handled by `src/proxy.ts` using the **Next.js 16 proxy convention** — NOT middleware. Middleware is deprecated in v16.
- Route handlers use the Next.js 15+ async `params` pattern and `NextRequest`/`NextResponse`.

## Database

- All DB access goes through `src/db/index.ts` (Neon serverless HTTP driver + Drizzle ORM).
- Schema is defined in `src/db/schema.ts`. To change the schema: edit this file, then run `pnpm db:push`. Never edit the DB directly.
- Search indexes are in `src/db/seed-search-indexes.sql` (run manually in Neon SQL editor).

## Ingredients

- All recipe creation **must** go through `resolveIngredients()` in `src/lib/ingredients.ts`.
- Dedup strategy: exact match on normalized name → trigram similarity > 0.8 → create new ingredient.
- Names are normalized: lowercased, singularized, whitespace collapsed.

## AI Parsing

- Provider interface in `src/lib/ai/provider.ts`. `getAIProvider()` is **async** (uses dynamic import).
- Shared prompt template in `src/lib/ai/parse-prompt.ts` — all extraction rules live here.
- Parse endpoint (`src/app/api/parse/route.ts`) flow: URL detection → scraping (Instagram/web/image) → AI provider → structured JSON.
- Auth: requires `x-api-key` header matching `API_SECRET_KEY` env var.

## Conventions

- Types come from `@recipe-book/shared` — do not duplicate type definitions in this app.
- ESLint config comes from `@recipe-book/eslint-config/base` — do not add local eslint dependencies.
- Env vars live in `.env.local` in this directory — never commit this file. Drizzle-kit commands use `dotenv-cli` to load it.
