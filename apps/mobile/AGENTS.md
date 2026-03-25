# @recipe-book/mobile — Agent Guidelines

## Framework

- **Expo SDK 55** with **Expo Router** — file-based routing in the `app/` directory.
- Root stack layout in `app/_layout.tsx`, tab layout in `app/(tabs)/_layout.tsx`.

## Styling

- Use React Native `StyleSheet.create` with the zinc color palette — **NOT** NativeWind or Tailwind.
- Dark mode: use the `useColors()` hook from `lib/useColors.ts` (wraps `useColorScheme`). It returns themed color values (text, background, surface, border, accent, chip, danger, etc.).
- Create styles inside `useMemo` keyed on `colors` so they update when the color scheme changes.

## API Integration

- All API calls go through the typed client from `@recipe-book/shared`, instantiated in `lib/api.ts`.
- Never use raw `fetch` — always use `api.recipes.*` or `api.parse.*` methods.

## Navigation

- Use `router.push()` / `router.back()` from `expo-router` for navigation.
- Use `useLocalSearchParams()` from `expo-router` to read route params (e.g., recipe `id`).

## Image Handling

- Use `expo-image-picker` for camera and photo library access.
- The picker returns base64-encoded image data which is sent directly to the parse API.

## Environment

- Env vars must use the `EXPO_PUBLIC_` prefix — they are embedded at compile time, not available at runtime.
- `EXPO_PUBLIC_API_URL` — backend URL (defaults to `http://localhost:3000`)
- `EXPO_PUBLIC_API_KEY` — API key for the parse endpoint

## Conventions

- Types come from `@recipe-book/shared` — do not duplicate type definitions in this app.
- ESLint config comes from `@recipe-book/eslint-config/base` — do not add local eslint dependencies.
- Metro config in `metro.config.js` is monorepo-aware (watches workspace root for shared package changes). Do not remove `watchFolders` or `nodeModulesPaths` settings.
