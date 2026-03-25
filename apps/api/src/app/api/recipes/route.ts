import { db } from "@/db";
import { recipes, recipeIngredients } from "@/db/schema";
import { sql, eq } from "drizzle-orm";
import { resolveIngredients } from "@/lib/ingredients";
import { NextRequest, NextResponse } from "next/server";

// GET /api/recipes?q=chicken&mealType=dinner&category=food
export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const q = searchParams.get("q");
  const mealType = searchParams.get("mealType");
  const category = searchParams.get("category");

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const conditions: any[] = [];

  if (mealType) {
    conditions.push(eq(recipes.mealType, mealType as typeof recipes.mealType.enumValues[number]));
  }

  if (category) {
    conditions.push(eq(recipes.category, category as typeof recipes.category.enumValues[number]));
  }

  if (q) {
    // Search across recipe title/description AND ingredient names
    conditions.push(
      sql`(
        to_tsvector('english', ${recipes.title} || ' ' || coalesce(${recipes.description}, ''))
          @@ plainto_tsquery('english', ${q})
        OR ${recipes.id} IN (
          SELECT ri.recipe_id FROM recipe_ingredients ri
          JOIN ingredients i ON i.id = ri.ingredient_id
          WHERE to_tsvector('english', i.name) @@ plainto_tsquery('english', ${q})
             OR i.name ILIKE '%' || ${q} || '%'
        )
      )`
    );
  }

  const whereClause =
    conditions.length > 0
      ? sql`${sql.join(conditions, sql` AND `)}`
      : undefined;

  const results = await db
    .select()
    .from(recipes)
    .where(whereClause)
    .orderBy(sql`${recipes.createdAt} DESC`);

  return NextResponse.json(results);
}

// POST /api/recipes
export async function POST(req: NextRequest) {
  const body = await req.json();

  // 1. Insert the recipe
  const [recipe] = await db
    .insert(recipes)
    .values({
      title: body.title,
      description: body.description,
      sourceUrl: body.sourceUrl,
      sourceType: body.sourceType || "manual",
      mealType: body.mealType || "dinner",
      category: body.category || "food",
      steps: body.steps || [],
      tags: body.tags || [],
      imageUrl: body.imageUrl,
      prepTime: body.prepTime,
      cookTime: body.cookTime,
      servings: body.servings,
      rawInput: body.rawInput,
    })
    .returning();

  // 2. Resolve ingredients (normalize + dedup + find-or-create)
  if (body.ingredients?.length) {
    const resolved = await resolveIngredients(body.ingredients);

    await db.insert(recipeIngredients).values(
      resolved.map((ri) => ({
        recipeId: recipe.id,
        ingredientId: ri.ingredientId,
        quantity: ri.quantity,
        unit: ri.unit,
        preparation: ri.preparation,
        optional: ri.optional,
      }))
    );
  }

  return NextResponse.json(recipe, { status: 201 });
}
