import Link from "next/link";

interface RecipeCardProps {
  id: string;
  title: string;
  description: string | null;
  mealType: string;
  category: string;
  tags: string[] | null;
  imageUrl: string | null;
  prepTime: string | null;
  cookTime: string | null;
}

export default function RecipeCard({
  id,
  title,
  description,
  mealType,
  category,
  tags,
  imageUrl,
  prepTime,
  cookTime,
}: RecipeCardProps) {
  return (
    <Link
      href={`/recipes/${id}`}
      className="group flex flex-col overflow-hidden rounded-xl border border-zinc-200 bg-white transition-shadow hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900"
    >
      {imageUrl ? (
        <div className="aspect-video w-full overflow-hidden bg-zinc-100 dark:bg-zinc-800">
          <img
            src={imageUrl}
            alt={title}
            className="h-full w-full object-cover transition-transform group-hover:scale-105"
          />
        </div>
      ) : (
        <div className="flex aspect-video w-full items-center justify-center bg-zinc-100 text-4xl dark:bg-zinc-800">
          {category === "drink" ? "🍹" : "🍽️"}
        </div>
      )}
      <div className="flex flex-1 flex-col gap-2 p-4">
        <h3 className="font-semibold text-zinc-900 group-hover:text-zinc-600 dark:text-zinc-100 dark:group-hover:text-zinc-300">
          {title}
        </h3>
        {description && (
          <p className="line-clamp-2 text-sm text-zinc-500 dark:text-zinc-400">
            {description}
          </p>
        )}
        <div className="mt-auto flex flex-wrap items-center gap-2 pt-2">
          <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-xs font-medium capitalize text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400">
            {mealType}
          </span>
          {(prepTime || cookTime) && (
            <span className="text-xs text-zinc-400 dark:text-zinc-500">
              {[prepTime && `Prep: ${prepTime}`, cookTime && `Cook: ${cookTime}`]
                .filter(Boolean)
                .join(" · ")}
            </span>
          )}
        </div>
        {tags && tags.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {tags.slice(0, 3).map((tag) => (
              <span
                key={tag}
                className="rounded bg-zinc-50 px-1.5 py-0.5 text-xs text-zinc-500 dark:bg-zinc-800 dark:text-zinc-500"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}
      </div>
    </Link>
  );
}
