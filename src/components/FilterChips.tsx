"use client";

import { useRouter, useSearchParams } from "next/navigation";

const mealTypes = ["breakfast", "lunch", "dinner", "appetizer", "side"];
const categories = ["food", "drink"];

export default function FilterChips() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const activeMealType = searchParams.get("mealType");
  const activeCategory = searchParams.get("category");

  function toggleFilter(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (params.get(key) === value) {
      params.delete(key);
    } else {
      params.set(key, value);
    }
    router.push(`/?${params.toString()}`);
  }

  return (
    <div className="flex flex-wrap gap-2">
      {mealTypes.map((type) => (
        <button
          key={type}
          onClick={() => toggleFilter("mealType", type)}
          className={`rounded-full px-3 py-1 text-xs font-medium capitalize transition-colors ${
            activeMealType === type
              ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
              : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-700"
          }`}
        >
          {type}
        </button>
      ))}
      <span className="mx-1 self-center text-zinc-300 dark:text-zinc-600">|</span>
      {categories.map((cat) => (
        <button
          key={cat}
          onClick={() => toggleFilter("category", cat)}
          className={`rounded-full px-3 py-1 text-xs font-medium capitalize transition-colors ${
            activeCategory === cat
              ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
              : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-700"
          }`}
        >
          {cat}
        </button>
      ))}
    </div>
  );
}
