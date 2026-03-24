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
  mealType: "breakfast" | "lunch" | "dinner" | "appetizer" | "side";
  category: "food" | "drink";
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
  sourceType: "web" | "instagram" | "photo" | "manual";
  mealType: "breakfast" | "lunch" | "dinner" | "appetizer" | "side";
  category: "food" | "drink";
  steps: Array<{ order: number; instruction: string }>;
  tags: string[] | null;
  imageUrl: string | null;
  prepTime: string | null;
  cookTime: string | null;
  servings: string | null;
  createdAt: Date;
  updatedAt: Date;
  ingredients: Array<{
    ingredientId: string;
    name: string;
    quantity: string | null;
    unit: string | null;
    preparation: string | null;
    optional: string | null;
  }>;
}
