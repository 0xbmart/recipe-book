import { getAIProvider } from "@/lib/ai/provider";
import { NextRequest, NextResponse } from "next/server";

// Simple API key auth
function authenticate(req: NextRequest): boolean {
  const key = req.headers.get("x-api-key");
  return key === process.env.API_SECRET_KEY;
}

function isInstagramUrl(url: string): boolean {
  return /^https?:\/\/(www\.)?instagram\.com\/(p|reel|tv)\//.test(url);
}

function decodeHtmlEntities(str: string): string {
  return str
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/&#x27;/g, "'")
    .replace(/&#x2F;/g, "/")
    .replace(/\\n/g, "\n")
    .replace(/\\u0040/g, "@");
}

/**
 * Extract Instagram post caption from the page HTML.
 *
 * Priority:
 * 1. Embedded JSON in script tags (contains full untruncated caption)
 * 2. og:description meta tag (may be truncated for very long captions)
 */
function extractInstagramCaption(html: string): {
  caption: string | null;
  imageUrl: string | null;
  author: string | null;
} {
  let caption: string | null = null;
  let imageUrl: string | null = null;
  let author: string | null = null;

  // 1. Try to find caption in embedded JSON (multiple possible formats)
  // Instagram embeds post data in various script patterns
  const scriptPatterns = [
    // window._sharedData or window.__additionalDataLoaded
    /window\._sharedData\s*=\s*({[\s\S]*?});<\/script>/,
    /window\.__additionalDataLoaded\s*\([^,]*,\s*({[\s\S]*?})\s*\);<\/script>/,
    // Newer format: embedded in a generic script with post data
    /"caption":\s*\{[^}]*"text":\s*"((?:[^"\\]|\\.)*)"/,
  ];

  for (const pattern of scriptPatterns) {
    const match = html.match(pattern);
    if (match) {
      try {
        if (pattern === scriptPatterns[2]) {
          // Direct caption text match
          caption = decodeHtmlEntities(match[1]);
        } else {
          // JSON blob — traverse to find caption
          const data = JSON.parse(match[1]);
          const postData =
            data?.entry_data?.PostPage?.[0]?.graphql?.shortcode_media ||
            data?.graphql?.shortcode_media;
          if (postData) {
            caption = postData.edge_media_to_caption?.edges?.[0]?.node?.text || null;
            imageUrl = postData.display_url || null;
            author = postData.owner?.username || null;
          }
        }
        if (caption) break;
      } catch {
        continue;
      }
    }
  }

  // 2. Fallback to og: meta tags
  if (!caption) {
    const descMatch = html.match(
      /<meta\s+(?:property|name)="og:description"\s+content="([^"]*)"/i
    );
    if (descMatch) {
      caption = decodeHtmlEntities(descMatch[1]);
    }
  }

  // Also try the standard description meta tag
  if (!caption) {
    const descMatch = html.match(
      /<meta\s+(?:property|name)="description"\s+content="([^"]*)"/i
    );
    if (descMatch) {
      caption = decodeHtmlEntities(descMatch[1]);
    }
  }

  if (!imageUrl) {
    const imgMatch = html.match(
      /<meta\s+(?:property|name)="og:image"\s+content="([^"]*)"/i
    );
    if (imgMatch) {
      imageUrl = decodeHtmlEntities(imgMatch[1]);
    }
  }

  if (!author) {
    const titleMatch = html.match(
      /<meta\s+(?:property|name)="og:title"\s+content="([^"]*)"/i
    );
    if (titleMatch) {
      // og:title is typically "Username on Instagram: ..."
      const parts = titleMatch[1].split(" on Instagram");
      author = parts[0]?.trim() || null;
    }
  }

  return { caption, imageUrl, author };
}

export async function POST(req: NextRequest) {
  if (!authenticate(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const { content, contentType } = body;
  // content: URL string, raw text, or base64 image data
  // contentType: "text" | "image"

  let textContent = content;
  let sourceUrl: string | undefined;
  let isInstagram = false;
  let instagramImageUrl: string | null = null;

  // If it's a URL, scrape it first
  if (contentType === "text" && content.startsWith("http")) {
    sourceUrl = content;
    isInstagram = isInstagramUrl(content);

    const response = await fetch(content, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15",
      },
    });
    const html = await response.text();

    if (isInstagram) {
      // Instagram-specific extraction
      const { caption, imageUrl, author } = extractInstagramCaption(html);

      if (caption) {
        // Build context string for the AI parser
        const parts = [];
        if (author) parts.push(`Posted by @${author} on Instagram`);
        parts.push(caption);
        textContent = parts.join("\n\n");
      } else {
        // Fallback: strip HTML like we do for other sites
        textContent = html
          .replace(/<[^>]*>/g, " ")
          .replace(/\s+/g, " ")
          .trim()
          .slice(0, 8000);
      }

      instagramImageUrl = imageUrl;
    } else {
      // Standard web scraping: try JSON-LD first
      const jsonLdMatch = html.match(
        /<script type="application\/ld\+json">([\s\S]*?)<\/script>/gi
      );
      if (jsonLdMatch) {
        for (const match of jsonLdMatch) {
          try {
            const jsonStr = match
              .replace(/<script type="application\/ld\+json">/i, "")
              .replace(/<\/script>/i, "");
            const parsed = JSON.parse(jsonStr);
            const recipe = Array.isArray(parsed)
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              ? parsed.find((p: any) => p["@type"] === "Recipe")
              : parsed["@type"] === "Recipe"
                ? parsed
                : null;
            if (recipe) {
              textContent = JSON.stringify(recipe);
              break;
            }
          } catch {
            continue;
          }
        }
      }

      // Fallback: strip HTML
      if (textContent === content) {
        textContent = html
          .replace(/<[^>]*>/g, " ")
          .replace(/\s+/g, " ")
          .trim()
          .slice(0, 8000);
      }
    }
  }

  try {
    const provider = await getAIProvider();
    const parsed = await provider.parseRecipe(
      textContent,
      contentType === "image" ? "image" : "text"
    );

    return NextResponse.json({
      ...parsed,
      sourceUrl,
      imageUrl: instagramImageUrl || undefined,
      sourceType: isInstagram
        ? "instagram"
        : sourceUrl
          ? "web"
          : contentType === "image"
            ? "photo"
            : "manual",
      rawInput: typeof textContent === "string" ? textContent.slice(0, 5000) : null,
    });
  } catch (error) {
    console.error("Parse error:", error);
    return NextResponse.json(
      { error: "Failed to parse recipe" },
      { status: 500 }
    );
  }
}
