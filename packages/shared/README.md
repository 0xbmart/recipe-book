# @recipe-book/shared

Shared types, constants, and typed API client used by both the API backend and the Expo mobile app.

## Exports

### Types

- `ParsedIngredient` — ingredient with name, quantity, unit, preparation
- `ParsedRecipe` — full parsed recipe structure
- `Recipe` — recipe row (without ingredients join)
- `RecipeWithIngredients` — recipe with resolved ingredients
- `ParseRequest` / `ParseResponse` — AI parse endpoint types
- `RecipeListParams` — search/filter query params
- `UpdateRecipeInput` — partial recipe update payload

### Constants

- `MEAL_TYPES` — `["breakfast", "lunch", "dinner", "appetizer", "side"]`
- `CATEGORIES` — `["food", "drink"]`
- `SOURCE_TYPES` — `["web", "instagram", "photo", "manual"]`
- `MealType`, `Category`, `SourceType` — derived union types

### API Client

```typescript
import { createApiClient } from "@recipe-book/shared";

const api = createApiClient({
  baseUrl: "http://localhost:3000",
  apiKey: "your-api-key", // sent as x-api-key header on parse requests
});

// Typed methods
const recipes = await api.recipes.list({ q: "chicken", mealType: "dinner" });
const recipe = await api.recipes.get("some-uuid");
const created = await api.recipes.create(parsedRecipe);
const updated = await api.recipes.update("some-uuid", { title: "New Title" });
await api.recipes.delete("some-uuid");

const parsed = await api.parse.recipe({ content: "https://example.com/recipe", contentType: "text" });
```

## Usage

This package has no build step. It's consumed as TypeScript source directly:

```json
{
  "dependencies": {
    "@recipe-book/shared": "workspace:*"
  }
}
```

Both Next.js and Metro (Expo) resolve the TypeScript source via the `"main": "./src/index.ts"` field.
