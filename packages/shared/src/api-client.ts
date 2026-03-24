import type {
  Recipe,
  RecipeWithIngredients,
  RecipeListParams,
  ParseRequest,
  ParseResponse,
  ParsedRecipe,
  UpdateRecipeInput,
} from "./types";

export interface ApiClientOptions {
  baseUrl: string;
  apiKey?: string;
  headers?: Record<string, string>;
}

async function request<T>(
  url: string,
  init?: RequestInit
): Promise<T> {
  const res = await fetch(url, init);
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(
      (body as { error?: string }).error ||
        `API error: ${res.status} ${res.statusText}`
    );
  }
  return res.json() as Promise<T>;
}

export function createApiClient(options: ApiClientOptions) {
  const { baseUrl, apiKey, headers: extraHeaders } = options;

  function headers(extra?: Record<string, string>): Record<string, string> {
    return {
      "Content-Type": "application/json",
      ...extraHeaders,
      ...extra,
    };
  }

  function url(path: string, params?: Record<string, string | undefined>): string {
    const u = new URL(path, baseUrl);
    if (params) {
      for (const [k, v] of Object.entries(params)) {
        if (v !== undefined) u.searchParams.set(k, v);
      }
    }
    return u.toString();
  }

  return {
    recipes: {
      list(params?: RecipeListParams): Promise<Recipe[]> {
        return request<Recipe[]>(
          url("/api/recipes", params as Record<string, string | undefined>)
        );
      },

      get(id: string): Promise<RecipeWithIngredients> {
        return request<RecipeWithIngredients>(
          url(`/api/recipes/${id}`)
        );
      },

      create(data: ParsedRecipe | ParseResponse): Promise<Recipe> {
        return request<Recipe>(url("/api/recipes"), {
          method: "POST",
          headers: headers(),
          body: JSON.stringify(data),
        });
      },

      update(id: string, data: UpdateRecipeInput): Promise<Recipe> {
        return request<Recipe>(url(`/api/recipes/${id}`), {
          method: "PUT",
          headers: headers(),
          body: JSON.stringify(data),
        });
      },

      delete(id: string): Promise<{ ok: true }> {
        return request<{ ok: true }>(url(`/api/recipes/${id}`), {
          method: "DELETE",
        });
      },
    },

    parse: {
      recipe(data: ParseRequest): Promise<ParseResponse> {
        return request<ParseResponse>(url("/api/parse"), {
          method: "POST",
          headers: headers(apiKey ? { "x-api-key": apiKey } : undefined),
          body: JSON.stringify(data),
        });
      },
    },
  };
}

export type ApiClient = ReturnType<typeof createApiClient>;
