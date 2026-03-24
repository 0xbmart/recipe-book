"use client";

import { useRouter } from "next/navigation";

interface Ingredient {
  ingredientId: string;
  name: string;
  quantity: string | null;
  unit: string | null;
  preparation: string | null;
  optional: string | null;
}

interface RecipeDetailProps {
  id: string;
  title: string;
  description: string | null;
  sourceUrl: string | null;
  sourceType: string;
  mealType: string;
  category: string;
  steps: Array<{ order: number; instruction: string }>;
  tags: string[] | null;
  imageUrl: string | null;
  prepTime: string | null;
  cookTime: string | null;
  servings: string | null;
  ingredients: Ingredient[];
}

export default function RecipeDetail({
  id,
  title,
  description,
  sourceUrl,
  mealType,
  category,
  steps,
  tags,
  imageUrl,
  prepTime,
  cookTime,
  servings,
  ingredients,
}: RecipeDetailProps) {
  const router = useRouter();

  async function handleDelete() {
    if (!confirm("Delete this recipe?")) return;
    await fetch(`/api/recipes/${id}`, { method: "DELETE" });
    router.push("/");
  }

  function formatIngredient(ing: Ingredient): string {
    const parts = [];
    if (ing.quantity) parts.push(ing.quantity);
    if (ing.unit) parts.push(ing.unit);
    parts.push(ing.name);
    if (ing.preparation) parts.push(`(${ing.preparation})`);
    if (ing.optional === "true") parts.push("— optional");
    return parts.join(" ");
  }

  return (
    <article className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-zinc-900 dark:text-zinc-100">
            {title}
          </h1>
          {description && (
            <p className="mt-2 text-lg text-zinc-600 dark:text-zinc-400">
              {description}
            </p>
          )}
        </div>
        <button
          onClick={handleDelete}
          className="shrink-0 rounded-lg border border-red-200 px-3 py-1.5 text-sm text-red-600 transition-colors hover:bg-red-50 dark:border-red-900 dark:text-red-400 dark:hover:bg-red-950"
        >
          Delete
        </button>
      </div>

      {/* Metadata */}
      <div className="flex flex-wrap gap-3">
        <span className="rounded-full bg-zinc-100 px-3 py-1 text-sm font-medium capitalize text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
          {mealType}
        </span>
        <span className="rounded-full bg-zinc-100 px-3 py-1 text-sm font-medium capitalize text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
          {category}
        </span>
        {prepTime && (
          <span className="text-sm text-zinc-500 dark:text-zinc-400">
            Prep: {prepTime}
          </span>
        )}
        {cookTime && (
          <span className="text-sm text-zinc-500 dark:text-zinc-400">
            Cook: {cookTime}
          </span>
        )}
        {servings && (
          <span className="text-sm text-zinc-500 dark:text-zinc-400">
            Serves: {servings}
          </span>
        )}
      </div>

      {tags && tags.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {tags.map((tag) => (
            <span
              key={tag}
              className="rounded bg-zinc-100 px-2 py-1 text-sm text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400"
            >
              #{tag}
            </span>
          ))}
        </div>
      )}

      {sourceUrl && (
        <a
          href={sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-block text-sm text-blue-600 underline hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300"
        >
          View original source
        </a>
      )}

      {imageUrl && (
        <img
          src={imageUrl}
          alt={title}
          className="w-full max-w-2xl rounded-xl object-cover"
        />
      )}

      {/* Ingredients */}
      {ingredients.length > 0 && (
        <section>
          <h2 className="mb-3 text-xl font-semibold text-zinc-900 dark:text-zinc-100">
            Ingredients
          </h2>
          <ul className="space-y-1.5">
            {ingredients.map((ing) => (
              <li
                key={ing.ingredientId}
                className="text-zinc-700 dark:text-zinc-300"
              >
                {formatIngredient(ing)}
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Steps */}
      {steps.length > 0 && (
        <section>
          <h2 className="mb-3 text-xl font-semibold text-zinc-900 dark:text-zinc-100">
            Instructions
          </h2>
          <ol className="space-y-4">
            {steps
              .sort((a, b) => a.order - b.order)
              .map((step) => (
                <li key={step.order} className="flex gap-3">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-zinc-900 text-sm font-medium text-white dark:bg-zinc-100 dark:text-zinc-900">
                    {step.order}
                  </span>
                  <p className="pt-0.5 text-zinc-700 dark:text-zinc-300">
                    {step.instruction}
                  </p>
                </li>
              ))}
          </ol>
        </section>
      )}
    </article>
  );
}
