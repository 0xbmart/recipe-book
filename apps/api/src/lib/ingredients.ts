import { db } from "@/db";
import { ingredients } from "@/db/schema";
import { eq, sql } from "drizzle-orm";
import pluralize from "pluralize";

/**
 * Normalize an ingredient name to a canonical form.
 * - lowercase
 * - trim whitespace
 * - singularize ("onions" → "onion", "tomatoes" → "tomato")
 * - collapse multiple spaces
 */
export function normalizeIngredientName(raw: string): string {
  const trimmed = raw.trim().toLowerCase().replace(/\s+/g, " ");
  return pluralize.singular(trimmed);
}

/**
 * Find an existing ingredient by exact match or fuzzy match,
 * or create a new one. Returns the ingredient row.
 *
 * Matching priority:
 * 1. Exact match on normalized name
 * 2. Trigram similarity > 0.8 (catches typos, minor variations)
 * 3. Create new ingredient
 */
export async function findOrCreateIngredient(rawName: string) {
  const normalized = normalizeIngredientName(rawName);

  // 1. Exact match
  const [exact] = await db
    .select()
    .from(ingredients)
    .where(eq(ingredients.name, normalized))
    .limit(1);

  if (exact) return exact;

  // 2. Fuzzy match using pg_trgm similarity
  const [fuzzy] = await db
    .select()
    .from(ingredients)
    .where(sql`similarity(${ingredients.name}, ${normalized}) > 0.8`)
    .orderBy(sql`similarity(${ingredients.name}, ${normalized}) DESC`)
    .limit(1);

  if (fuzzy) return fuzzy;

  // 3. Create new
  const [created] = await db
    .insert(ingredients)
    .values({ name: normalized })
    .returning();

  return created;
}

/**
 * Bulk find-or-create for a list of parsed ingredients.
 * Returns an array of { ingredientId, quantity, unit, preparation }
 * ready to insert into recipe_ingredients.
 */
export async function resolveIngredients(
  parsed: Array<{
    name: string;
    quantity: string;
    unit: string;
    preparation?: string;
    optional?: boolean;
  }>
) {
  const resolved = [];

  for (const item of parsed) {
    const ingredient = await findOrCreateIngredient(item.name);
    resolved.push({
      ingredientId: ingredient.id,
      quantity: item.quantity || null,
      unit: item.unit || null,
      preparation: item.preparation || null,
      optional: item.optional ? "true" : "false",
    });
  }

  return resolved;
}
