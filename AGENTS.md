<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# Recipe Book — Agent Guidelines

## Monorepo Structure

This is a **Turborepo + pnpm workspace** monorepo:

```
apps/
  api/          — Next.js 16 API-only backend (@recipe-book/api)
  mobile/       — Expo React Native app (@recipe-book/mobile)
packages/
  shared/       — Shared types, constants, typed API client (@recipe-book/shared)
  typescript-config/ — Shared tsconfig bases
  eslint-config/     — Shared ESLint configs
```

### Key Commands

- `pnpm turbo dev` — Start all apps in dev mode
- `pnpm turbo typecheck` — Typecheck all packages
- `pnpm turbo lint` — Lint all packages
- `pnpm turbo build` — Build all packages
- `pnpm --filter @recipe-book/api dev` — Start just the API
- `pnpm --filter @recipe-book/mobile dev` — Start just the Expo app

## API Backend (`apps/api/`)

- **Next.js 16 App Router** — API routes only, no web UI
- **Neon Postgres** via `@neondatabase/serverless` — all DB access through `src/db/index.ts`
- **Drizzle ORM** — schema in `src/db/schema.ts`
- CORS handled by `src/proxy.ts` (Next.js 16 proxy convention, not middleware)
- `.env.local` in `apps/api/` holds all secrets — never commit

### API Routes

- `GET /api/recipes` — List/search recipes (params: `q`, `mealType`, `category`)
- `POST /api/recipes` — Create recipe
- `GET /api/recipes/[id]` — Get recipe with ingredients
- `PUT /api/recipes/[id]` — Update recipe
- `DELETE /api/recipes/[id]` — Delete recipe
- `POST /api/parse` — AI recipe parsing (requires `x-api-key` header)

### Database

- Schema changes go in `apps/api/src/db/schema.ts`, then run `pnpm --filter @recipe-book/api db:push`
- Search indexes managed via `src/db/seed-search-indexes.sql`
- Ingredients normalized and deduplicated via trigram similarity in `src/lib/ingredients.ts`

### AI Parsing

- Provider interface in `src/lib/ai/provider.ts` — swap via `AI_PROVIDER` env var
- Shared prompt in `src/lib/ai/parse-prompt.ts`
- Parse endpoint handles URL scraping, Instagram extraction, and image parsing

## Mobile App (`apps/mobile/`)

- **Expo SDK 55** with **Expo Router** (file-based routing)
- **React Native StyleSheet** for styling (zinc color palette, dark mode via `useColorScheme`)
- Uses `@recipe-book/shared` API client for all backend communication
- `expo-image-picker` for camera/photo recipe input
- Metro configured for monorepo in `metro.config.js`
- EAS Build config in `eas.json`

### Screens

- `app/(tabs)/index.tsx` — Recipe list with search + filter chips
- `app/(tabs)/add.tsx` — Add recipe (URL / Photo / Manual input modes)
- `app/recipes/[id].tsx` — Recipe detail with delete

### Environment

- `EXPO_PUBLIC_API_URL` — Backend URL (defaults to `http://localhost:3000`)
- `EXPO_PUBLIC_API_KEY` — API key for parse endpoint

## Shared Package (`packages/shared/`)

- `src/types.ts` — Single source of truth for all API types
- `src/constants.ts` — `MEAL_TYPES`, `CATEGORIES`, `SOURCE_TYPES` as const arrays
- `src/api-client.ts` — Typed `fetch` wrapper used by both mobile app and tests
- No build step — consumed as TypeScript source via `"main": "./src/index.ts"`

## Key Patterns

- Ingredient dedup: `findOrCreateIngredient()` checks exact match → trigram similarity > 0.8 → create new
- Instagram links: detected via URL pattern, caption extracted from embedded JSON or og:meta
- Web URLs: JSON-LD `@type: "Recipe"` extraction first, HTML stripping fallback
- All recipe creation goes through `resolveIngredients()` to normalize and deduplicate
