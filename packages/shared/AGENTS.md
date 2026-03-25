# @recipe-book/shared — Agent Guidelines

## Purpose

This package is the **single source of truth** for API types, constants, and the typed API client. Both `apps/api` and `apps/mobile` depend on it.

## No Build Step

This package has no build step. It is consumed as TypeScript source directly via `"main": "./src/index.ts"`. Both Next.js and Metro (Expo) resolve the TS source without compilation.

## Files

- `src/types.ts` — All API request/response types. Changes here intentionally propagate type errors to both apps — this is the e2e typing contract.
- `src/constants.ts` — `MEAL_TYPES`, `CATEGORIES`, `SOURCE_TYPES` as `const` arrays with derived union types.
- `src/api-client.ts` — Typed `fetch` wrapper. `createApiClient()` returns methods for all 6 API endpoints.
- `src/index.ts` — Barrel export. All public types, constants, and `createApiClient` must be exported here.

## Adding a New API Endpoint

1. Add request/response types in `src/types.ts`
2. Add the client method in `src/api-client.ts`
3. Export any new types from `src/index.ts`

## Constraints

- Do not add runtime dependencies — this package must stay zero-dep (relies only on the global `fetch` API).
- Do not add a build step or bundler — the no-build approach is intentional for DX simplicity.
