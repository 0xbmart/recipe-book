import { db } from "@/db";
import { recipes, recipeIngredients, ingredients } from "@/db/schema";
import { eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";

// GET /api/recipes/:id — returns recipe with fully resolved ingredients
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const [recipe] = await db
    .select()
    .from(recipes)
    .where(eq(recipes.id, id))
    .limit(1);

  if (!recipe) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  // Fetch ingredients with their canonical names
  const recipeIngs = await db
    .select({
      ingredientId: ingredients.id,
      name: ingredients.name,
      quantity: recipeIngredients.quantity,
      unit: recipeIngredients.unit,
      preparation: recipeIngredients.preparation,
      optional: recipeIngredients.optional,
    })
    .from(recipeIngredients)
    .innerJoin(ingredients, eq(recipeIngredients.ingredientId, ingredients.id))
    .where(eq(recipeIngredients.recipeId, id));

  return NextResponse.json({ ...recipe, ingredients: recipeIngs });
}

// DELETE /api/recipes/:id
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  await db.delete(recipes).where(eq(recipes.id, id));
  // recipe_ingredients rows cascade-delete automatically
  return NextResponse.json({ ok: true });
}

// PUT /api/recipes/:id — update recipe metadata
export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await req.json();

  const [updated] = await db
    .update(recipes)
    .set({
      title: body.title,
      description: body.description,
      mealType: body.mealType,
      category: body.category,
      steps: body.steps,
      tags: body.tags,
      prepTime: body.prepTime,
      cookTime: body.cookTime,
      servings: body.servings,
      updatedAt: new Date(),
    })
    .where(eq(recipes.id, id))
    .returning();

  return NextResponse.json(updated);
}
