import { AIProvider, ParsedRecipe } from "./provider";
import { RECIPE_PARSE_PROMPT } from "./parse-prompt";

export class GroqProvider implements AIProvider {
  private apiKey: string;

  constructor() {
    this.apiKey = process.env.GROQ_API_KEY!;
  }

  async parseRecipe(content: string, contentType: "text" | "image"): Promise<ParsedRecipe> {
    const messages =
      contentType === "image"
        ? [
            {
              role: "user" as const,
              content: [
                { type: "text" as const, text: RECIPE_PARSE_PROMPT },
                { type: "image_url" as const, image_url: { url: content } },
              ],
            },
          ]
        : [
            {
              role: "user" as const,
              content: `${RECIPE_PARSE_PROMPT}\n\nContent:\n${content}`,
            },
          ];

    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model:
          contentType === "image"
            ? "meta-llama/llama-4-scout-17b-16e-instruct"
            : "llama-3.3-70b-versatile",
        messages,
        temperature: 0.1,
        max_tokens: 2000,
      }),
    });

    const data = await response.json();
    const text = data.choices[0].message.content;
    const cleaned = text.replace(/```json\n?|```\n?/g, "").trim();
    return JSON.parse(cleaned) as ParsedRecipe;
  }
}
