"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type InputMode = "url" | "photo" | "manual";

export default function AddRecipeForm() {
  const router = useRouter();
  const [mode, setMode] = useState<InputMode>("url");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // URL mode
  const [url, setUrl] = useState("");

  // Photo mode
  const [imageData, setImageData] = useState<string | null>(null);

  // Manual mode
  const [manualText, setManualText] = useState("");

  // Parsed preview
  const [preview, setPreview] = useState<any>(null);

  async function handleParse() {
    setLoading(true);
    setError(null);

    try {
      let content: string;
      let contentType: "text" | "image";

      if (mode === "url") {
        content = url;
        contentType = "text";
      } else if (mode === "photo") {
        if (!imageData) {
          setError("Please select an image");
          setLoading(false);
          return;
        }
        content = imageData;
        contentType = "image";
      } else {
        content = manualText;
        contentType = "text";
      }

      const res = await fetch("/api/parse", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ content, contentType }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to parse recipe");
      }

      const parsed = await res.json();
      setPreview(parsed);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleSave() {
    if (!preview) return;
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/recipes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(preview),
      });

      if (!res.ok) throw new Error("Failed to save recipe");

      const recipe = await res.json();
      router.push(`/recipes/${recipe.id}`);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      setImageData(reader.result as string);
    };
    reader.readAsDataURL(file);
  }

  if (preview) {
    return (
      <div className="space-y-6">
        <h2 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">
          Preview: {preview.title}
        </h2>
        {preview.description && (
          <p className="text-zinc-600 dark:text-zinc-400">{preview.description}</p>
        )}

        <div className="flex flex-wrap gap-2">
          <span className="rounded-full bg-zinc-100 px-3 py-1 text-sm capitalize dark:bg-zinc-800">
            {preview.mealType}
          </span>
          <span className="rounded-full bg-zinc-100 px-3 py-1 text-sm capitalize dark:bg-zinc-800">
            {preview.category}
          </span>
          {preview.prepTime && (
            <span className="text-sm text-zinc-500">Prep: {preview.prepTime}</span>
          )}
          {preview.cookTime && (
            <span className="text-sm text-zinc-500">Cook: {preview.cookTime}</span>
          )}
        </div>

        {preview.ingredients?.length > 0 && (
          <div>
            <h3 className="mb-2 font-semibold text-zinc-900 dark:text-zinc-100">
              Ingredients
            </h3>
            <ul className="space-y-1 text-sm text-zinc-700 dark:text-zinc-300">
              {preview.ingredients.map((ing: any, i: number) => (
                <li key={i}>
                  {[ing.quantity, ing.unit, ing.name, ing.preparation && `(${ing.preparation})`]
                    .filter(Boolean)
                    .join(" ")}
                </li>
              ))}
            </ul>
          </div>
        )}

        {preview.steps?.length > 0 && (
          <div>
            <h3 className="mb-2 font-semibold text-zinc-900 dark:text-zinc-100">
              Steps
            </h3>
            <ol className="space-y-2 text-sm text-zinc-700 dark:text-zinc-300">
              {preview.steps.map((step: any) => (
                <li key={step.order}>
                  <strong>{step.order}.</strong> {step.instruction}
                </li>
              ))}
            </ol>
          </div>
        )}

        {error && <p className="text-sm text-red-600">{error}</p>}

        <div className="flex gap-3">
          <button
            onClick={handleSave}
            disabled={loading}
            className="rounded-lg bg-zinc-900 px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-zinc-700 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
          >
            {loading ? "Saving..." : "Save Recipe"}
          </button>
          <button
            onClick={() => setPreview(null)}
            className="rounded-lg border border-zinc-300 px-6 py-2.5 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            Back
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Mode tabs */}
      <div className="flex gap-1 rounded-lg bg-zinc-100 p-1 dark:bg-zinc-800">
        {(["url", "photo", "manual"] as InputMode[]).map((m) => (
          <button
            key={m}
            onClick={() => setMode(m)}
            className={`flex-1 rounded-md px-4 py-2 text-sm font-medium capitalize transition-colors ${
              mode === m
                ? "bg-white text-zinc-900 shadow-sm dark:bg-zinc-700 dark:text-zinc-100"
                : "text-zinc-500 hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-200"
            }`}
          >
            {m === "url" ? "From URL" : m === "photo" ? "From Photo" : "Manual"}
          </button>
        ))}
      </div>

      {/* URL input */}
      {mode === "url" && (
        <input
          type="url"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="Paste a recipe URL..."
          className="w-full rounded-lg border border-zinc-300 bg-white px-4 py-2.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-500 focus:outline-none focus:ring-1 focus:ring-zinc-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
        />
      )}

      {/* Photo upload */}
      {mode === "photo" && (
        <div className="space-y-3">
          <input
            type="file"
            accept="image/*"
            onChange={handleImageUpload}
            className="block w-full text-sm text-zinc-500 file:mr-4 file:rounded-lg file:border-0 file:bg-zinc-100 file:px-4 file:py-2 file:text-sm file:font-medium file:text-zinc-700 hover:file:bg-zinc-200 dark:text-zinc-400 dark:file:bg-zinc-800 dark:file:text-zinc-300"
          />
          {imageData && (
            <img
              src={imageData}
              alt="Preview"
              className="max-h-64 rounded-lg object-contain"
            />
          )}
        </div>
      )}

      {/* Manual text input */}
      {mode === "manual" && (
        <textarea
          value={manualText}
          onChange={(e) => setManualText(e.target.value)}
          placeholder="Paste or type the recipe text..."
          rows={10}
          className="w-full rounded-lg border border-zinc-300 bg-white px-4 py-2.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-500 focus:outline-none focus:ring-1 focus:ring-zinc-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
        />
      )}

      {error && <p className="text-sm text-red-600">{error}</p>}

      <button
        onClick={handleParse}
        disabled={loading}
        className="rounded-lg bg-zinc-900 px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-zinc-700 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
      >
        {loading ? "Parsing..." : "Parse Recipe"}
      </button>
    </div>
  );
}
