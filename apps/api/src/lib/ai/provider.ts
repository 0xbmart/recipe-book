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

export function getAIProvider(): AIProvider {
  const provider = process.env.AI_PROVIDER || "groq";
  switch (provider) {
    case "anthropic":
      // Dynamic import to avoid loading unused SDK
      const { AnthropicProvider } = require("./anthropic");
      return new AnthropicProvider();
    case "groq":
    default:
      const { GroqProvider } = require("./groq");
      return new GroqProvider();
  }
}
