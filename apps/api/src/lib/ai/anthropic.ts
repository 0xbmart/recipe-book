import { AIProvider, ParsedRecipe } from "./provider";
import { RECIPE_PARSE_PROMPT } from "./parse-prompt";

export class AnthropicProvider implements AIProvider {
  private apiKey: string;

  constructor() {
    this.apiKey = process.env.ANTHROPIC_API_KEY!;
  }

  async parseRecipe(content: string, contentType: "text" | "image"): Promise<ParsedRecipe> {
    const messages =
      contentType === "image"
        ? [
            {
              role: "user" as const,
              content: [
                { type: "text" as const, text: RECIPE_PARSE_PROMPT },
                {
                  type: "image" as const,
                  source: {
                    type: "base64" as const,
                    media_type: "image/jpeg",
                    data: content,
                  },
                },
              ],
            },
          ]
        : [
            {
              role: "user" as const,
              content: `${RECIPE_PARSE_PROMPT}\n\nContent:\n${content}`,
            },
          ];

    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "x-api-key": this.apiKey,
        "anthropic-version": "2023-06-01",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: 2000,
        messages,
      }),
    });

    const data = await response.json();
    const text = data.content[0].text;
    const cleaned = text.replace(/```json\n?|```\n?/g, "").trim();
    return JSON.parse(cleaned) as ParsedRecipe;
  }
}
