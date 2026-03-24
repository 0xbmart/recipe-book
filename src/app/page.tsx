import { Suspense } from "react";
import SearchBar from "@/components/SearchBar";
import FilterChips from "@/components/FilterChips";
import RecipeCard from "@/components/RecipeCard";

async function getRecipes(searchParams: {
  q?: string;
  mealType?: string;
  category?: string;
}) {
  const params = new URLSearchParams();
  if (searchParams.q) params.set("q", searchParams.q);
  if (searchParams.mealType) params.set("mealType", searchParams.mealType);
  if (searchParams.category) params.set("category", searchParams.category);

  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";
  const res = await fetch(`${baseUrl}/api/recipes?${params.toString()}`, {
    cache: "no-store",
  });
  if (!res.ok) return [];
  return res.json();
}

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; mealType?: string; category?: string }>;
}) {
  const params = await searchParams;
  const recipes = await getRecipes(params);

  return (
    <div className="space-y-6">
      <Suspense>
        <SearchBar />
        <FilterChips />
      </Suspense>

      {recipes.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <p className="text-lg text-zinc-500 dark:text-zinc-400">
            No recipes yet. Add your first one!
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {recipes.map((recipe: any) => (
            <RecipeCard
              key={recipe.id}
              id={recipe.id}
              title={recipe.title}
              description={recipe.description}
              mealType={recipe.mealType}
              category={recipe.category}
              tags={recipe.tags}
              imageUrl={recipe.imageUrl}
              prepTime={recipe.prepTime}
              cookTime={recipe.cookTime}
            />
          ))}
        </div>
      )}
    </div>
  );
}
