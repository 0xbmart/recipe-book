# Recipe Book — Agent Guidelines

## Monorepo Structure

This is a **Turborepo + pnpm workspace** monorepo. Each app and package has its own `AGENTS.md` with specific guidelines.

```
apps/
  api/          — Next.js 16 API-only backend (@recipe-book/api)
  mobile/       — Expo React Native app (@recipe-book/mobile)
packages/
  shared/       — Shared types, constants, typed API client (@recipe-book/shared)
  typescript-config/ — Shared tsconfig bases
  eslint-config/     — Shared ESLint config
```

### Key Commands

- `pnpm dev` — Start all apps in dev mode (interactive TUI)
- `pnpm typecheck` — Typecheck all packages
- `pnpm lint` — Lint all packages
- `pnpm build` — Build all packages
- `pnpm --filter @recipe-book/api dev` — Start just the API
- `pnpm --filter @recipe-book/mobile dev` — Start just the Expo app

## Validation

After every major feature implementation, run the following checks and ensure they pass before considering the work complete:

```bash
pnpm typecheck   # Must pass with zero errors across all packages
pnpm lint        # Must pass with zero errors across all packages
```

Do not skip these checks. Type and lint errors in one package often surface breaking changes in another — catching them immediately is the whole point of the monorepo.

## Cross-Cutting Patterns

- **Types and constants** are defined in `packages/shared/` and imported by both apps. Never duplicate type definitions in an app.
- **ESLint config** is shared from `packages/eslint-config/`. Apps import it — they do not define their own eslint deps.
- **TypeScript config** bases live in `packages/typescript-config/`. Apps extend them.
- **Ingredient dedup** is a key domain pattern: `findOrCreateIngredient()` checks exact match → trigram similarity > 0.8 → create new.
- **Recipe creation** always goes through `resolveIngredients()` to normalize and deduplicate ingredients.
- **Instagram links**: detected via URL pattern, caption extracted from embedded JSON or og:meta tags.
- **Web URLs**: JSON-LD `@type: "Recipe"` extraction first, HTML stripping fallback.
