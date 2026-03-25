# @recipe-book/mobile

Expo React Native app for Recipe Book. The sole UI for browsing, searching, and adding recipes.

## Screens

- **Recipes** (`app/(tabs)/index.tsx`) — Recipe list with search bar, meal type/category filter chips, and pull-to-refresh
- **Add Recipe** (`app/(tabs)/add.tsx`) — Three input modes: URL, Camera/Photo, Manual text entry. Parses with AI, shows preview, then saves.
- **Recipe Detail** (`app/recipes/[id].tsx`) — Full recipe view with ingredients, steps, metadata, and delete

## Features

- Search and filter recipes by meal type and category
- Import recipes from URLs, photos (camera or library), or manual text
- AI-powered recipe parsing via the API backend
- Dark mode support (automatic, follows system setting)
- Typed API client from `@recipe-book/shared`

## Getting Started

1. Create `.env.local` in this directory:
   ```
   EXPO_PUBLIC_API_URL=http://localhost:3000
   EXPO_PUBLIC_API_KEY=your-api-secret-key
   ```

2. Start the Expo dev server:
   ```bash
   pnpm --filter @recipe-book/mobile dev
   ```

3. Press `i` to open in iOS Simulator, or scan the QR code with Expo Go on your phone.

## Building for Device

Requires [EAS CLI](https://docs.expo.dev/build/introduction/) and an Apple Developer account.

```bash
# Development build (includes dev tools)
eas build --platform ios --profile development

# Preview build (ad-hoc, install directly on your iPhone)
eas build --platform ios --profile preview

# Production build (App Store)
eas build --platform ios --profile production
eas submit --platform ios
```

Set `EXPO_PUBLIC_API_URL` and `EXPO_PUBLIC_API_KEY` in [EAS secrets](https://docs.expo.dev/build-reference/variables/).

## Scripts

| Command | Description |
|---------|-------------|
| `pnpm dev` | Start Expo dev server |
| `pnpm ios` | Start and open iOS Simulator |
| `pnpm android` | Start and open Android emulator |
| `pnpm typecheck` | Run TypeScript type checking |
| `pnpm lint` | Run ESLint |

## Notes

- Metro bundler is configured for monorepo support in `metro.config.js` (watches workspace root + resolves shared packages)
- Expo Router provides file-based routing (similar mental model to Next.js App Router)
- `expo-image-picker` is used for camera and photo library access
