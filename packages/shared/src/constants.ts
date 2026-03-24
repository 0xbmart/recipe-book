export const MEAL_TYPES = [
  "breakfast",
  "lunch",
  "dinner",
  "appetizer",
  "side",
] as const;
export type MealType = (typeof MEAL_TYPES)[number];

export const CATEGORIES = ["food", "drink"] as const;
export type Category = (typeof CATEGORIES)[number];

export const SOURCE_TYPES = [
  "web",
  "instagram",
  "photo",
  "manual",
] as const;
export type SourceType = (typeof SOURCE_TYPES)[number];
