import type { MealType, Category, SourceType } from "./constants";

export interface ParsedIngredient {
  name: string;
  quantity: string;
  unit: string;
  preparation?: string;
  optional?: boolean;
}

export interface ParsedRecipe {
  title: string;
  description?: string;
  ingredients: ParsedIngredient[];
  steps: Array<{ order: number; instruction: string }>;
  mealType: MealType;
  category: Category;
  prepTime?: string;
  cookTime?: string;
  servings?: string;
  tags?: string[];
}

export interface RecipeWithIngredients {
  id: string;
  title: string;
  description: string | null;
  sourceUrl: string | null;
  sourceType: SourceType;
  mealType: MealType;
  category: Category;
  steps: Array<{ order: number; instruction: string }>;
  tags: string[] | null;
  imageUrl: string | null;
  prepTime: string | null;
  cookTime: string | null;
  servings: string | null;
  createdAt: string;
  updatedAt: string;
  ingredients: Array<{
    ingredientId: string;
    name: string;
    quantity: string | null;
    unit: string | null;
    preparation: string | null;
    optional: string | null;
  }>;
}

/** Recipe row without ingredients join */
export interface Recipe {
  id: string;
  title: string;
  description: string | null;
  sourceUrl: string | null;
  sourceType: SourceType;
  mealType: MealType;
  category: Category;
  steps: Array<{ order: number; instruction: string }>;
  tags: string[] | null;
  imageUrl: string | null;
  prepTime: string | null;
  cookTime: string | null;
  servings: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ParseRequest {
  content: string;
  contentType: "text" | "image";
}

export interface ParseResponse extends ParsedRecipe {
  sourceUrl?: string;
  imageUrl?: string;
  sourceType: SourceType;
  rawInput?: string;
}

export interface RecipeListParams {
  q?: string;
  mealType?: MealType;
  category?: Category;
}

export interface UpdateRecipeInput {
  title?: string;
  description?: string;
  mealType?: MealType;
  category?: Category;
  steps?: Array<{ order: number; instruction: string }>;
  tags?: string[];
  prepTime?: string;
  cookTime?: string;
  servings?: string;
}
