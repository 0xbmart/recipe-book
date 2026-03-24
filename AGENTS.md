<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# Recipe Book — Agent Guidelines

## Architecture

- **Next.js 16 App Router** with `src/` directory structure
- **Neon Postgres** via `@neondatabase/serverless` — all DB access goes through `src/db/index.ts`
- **Drizzle ORM** for schema and queries — schema defined in `src/db/schema.ts`
- **Tailwind CSS v4** for styling

## Conventions

- Route handlers use Next.js 15+ async `params` pattern: `{ params }: { params: Promise<{ id: string }> }`
- Client components are marked with `"use client"` directive
- Server components fetch data directly; client components call API routes via `fetch`
- Database environment variables are loaded via `dotenv-cli` for drizzle-kit commands (see `package.json` scripts)
- `.env.local` holds all secrets — never commit this file

## Database

- Schema changes go in `src/db/schema.ts`, then run `npm run db:push`
- Search indexes are managed manually via `src/db/seed-search-indexes.sql`
- Ingredients are normalized (lowercase, singular) and deduplicated via trigram similarity in `src/lib/ingredients.ts`

## AI Parsing

- Provider interface in `src/lib/ai/provider.ts` — swap between Groq and Anthropic via `AI_PROVIDER` env var
- Shared prompt in `src/lib/ai/parse-prompt.ts` — all recipe extraction rules live here
- Parse endpoint (`src/app/api/parse/route.ts`) handles URL scraping, Instagram extraction, and image parsing before calling the AI provider

## Key Patterns

- Ingredient dedup: `findOrCreateIngredient()` checks exact match → trigram similarity > 0.8 → create new
- Instagram links: detected via URL pattern, caption extracted from embedded JSON or og:meta tags
- Web URLs: JSON-LD `@type: "Recipe"` extraction first, HTML stripping fallback
- All recipe creation goes through `resolveIngredients()` to normalize and deduplicate
