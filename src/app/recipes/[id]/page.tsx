import { notFound } from "next/navigation";
import RecipeDetail from "@/components/RecipeDetail";

async function getRecipe(id: string) {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";
  const res = await fetch(`${baseUrl}/api/recipes/${id}`, {
    cache: "no-store",
  });
  if (!res.ok) return null;
  return res.json();
}

export default async function RecipeDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const recipe = await getRecipe(id);

  if (!recipe) notFound();

  return (
    <RecipeDetail
      id={recipe.id}
      title={recipe.title}
      description={recipe.description}
      sourceUrl={recipe.sourceUrl}
      sourceType={recipe.sourceType}
      mealType={recipe.mealType}
      category={recipe.category}
      steps={recipe.steps}
      tags={recipe.tags}
      imageUrl={recipe.imageUrl}
      prepTime={recipe.prepTime}
      cookTime={recipe.cookTime}
      servings={recipe.servings}
      ingredients={recipe.ingredients}
    />
  );
}
