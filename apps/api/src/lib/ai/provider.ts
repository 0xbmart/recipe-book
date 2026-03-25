export interface ParsedIngredient {
  name: string;
  quantity: string;
  unit: string;
  preparation?: string;
  optional?: boolean;
}

export interface ParsedRecipe {
  title: string;
  description?: string;
  ingredients: ParsedIngredient[];
  steps: Array<{ order: number; instruction: string }>;
  mealType: "breakfast" | "lunch" | "dinner" | "appetizer" | "side";
  category: "food" | "drink";
  prepTime?: string;
  cookTime?: string;
  servings?: string;
  tags?: string[];
}

export interface AIProvider {
  parseRecipe(content: string, contentType: "text" | "image"): Promise<ParsedRecipe>;
}

export async function getAIProvider(): Promise<AIProvider> {
  const provider = process.env.AI_PROVIDER || "groq";
  switch (provider) {
    case "anthropic": {
      const { AnthropicProvider } = await import("./anthropic");
      return new AnthropicProvider();
    }
    case "groq":
    default: {
      const { GroqProvider } = await import("./groq");
      return new GroqProvider();
    }
  }
}
