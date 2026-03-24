import AddRecipeForm from "@/components/AddRecipeForm";

export default function NewRecipePage() {
  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-6 text-2xl font-bold text-zinc-900 dark:text-zinc-100">
        Add Recipe
      </h1>
      <AddRecipeForm />
    </div>
  );
}
