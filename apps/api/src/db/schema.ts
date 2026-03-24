import {
  pgTable, uuid, text, timestamp, jsonb, pgEnum, uniqueIndex,
} from "drizzle-orm/pg-core";

// --- Enums ---

export const sourceTypeEnum = pgEnum("source_type", [
  "web", "instagram", "photo", "manual",
]);

export const mealTypeEnum = pgEnum("meal_type", [
  "breakfast", "lunch", "dinner", "appetizer", "side",
]);

export const categoryEnum = pgEnum("category", ["food", "drink"]);

// --- Recipes ---

export const recipes = pgTable("recipes", {
  id: uuid("id").defaultRandom().primaryKey(),
  title: text("title").notNull(),
  description: text("description"),
  sourceUrl: text("source_url"),
  sourceType: sourceTypeEnum("source_type").notNull().default("manual"),
  mealType: mealTypeEnum("meal_type").notNull().default("dinner"),
  category: categoryEnum("category").notNull().default("food"),
  steps: jsonb("steps")
    .notNull()
    .$type<Array<{ order: number; instruction: string }>>()
    .default([]),
  tags: text("tags").array().default([]),
  imageUrl: text("image_url"),
  prepTime: text("prep_time"),
  cookTime: text("cook_time"),
  servings: text("servings"),
  rawInput: text("raw_input"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// --- Ingredients (canonical, deduplicated) ---

export const ingredients = pgTable("ingredients", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull().unique(), // normalized: lowercase, singular
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// --- Recipe ↔ Ingredient join table ---

export const recipeIngredients = pgTable("recipe_ingredients", {
  id: uuid("id").defaultRandom().primaryKey(),
  recipeId: uuid("recipe_id")
    .references(() => recipes.id, { onDelete: "cascade" })
    .notNull(),
  ingredientId: uuid("ingredient_id")
    .references(() => ingredients.id, { onDelete: "cascade" })
    .notNull(),
  quantity: text("quantity"),       // "2", "1/2", "3-4"
  unit: text("unit"),              // "cups", "lbs", "cloves", "large"
  preparation: text("preparation"), // "diced", "minced", "thinly sliced", "room temperature"
  optional: text("optional").default("false"), // "true" / "false"
});

// --- Future: Meal Plans ---

export const mealPlans = pgTable("meal_plans", {
  id: uuid("id").defaultRandom().primaryKey(),
  weekStart: timestamp("week_start").notNull(),
  plan: jsonb("plan").$type<Record<string, string[]>>(), // { "monday": [recipeId, ...] }
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// --- Future: Grocery Lists ---

export const groceryLists = pgTable("grocery_lists", {
  id: uuid("id").defaultRandom().primaryKey(),
  mealPlanId: uuid("meal_plan_id").references(() => mealPlans.id),
  items: jsonb("items").$type<
    Array<{ ingredientId: string; name: string; quantity: string; unit: string; checked: boolean }>
  >(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
