# Recipe Book

A personal recipe manager that captures recipes from any source (URLs, Instagram, photos, manual entry), parses them with AI, and provides search/filter functionality. Built with Next.js, Neon Postgres, and Drizzle ORM.

## Tech Stack

| Layer | Tool |
|-------|------|
| Framework | Next.js 16 (App Router) |
| Database | Neon (Postgres) with full-text search, pg_trgm |
| ORM | Drizzle ORM + drizzle-kit |
| AI Parsing | Groq (Llama 3), swappable to Anthropic (Claude) |
| Styling | Tailwind CSS v4 |
| Deployment | Vercel |

## Getting Started

### Prerequisites

- Node.js 20+
- A [Neon](https://neon.tech) database
- A [Groq](https://console.groq.com) API key (free tier)

### Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Copy `.env.local` and fill in your credentials:
   ```bash
   DATABASE_URL=postgresql://...
   AI_PROVIDER=groq
   GROQ_API_KEY=gsk_...
   API_SECRET_KEY=your-random-secret
   ```

3. Push the database schema:
   ```bash
   npm run db:push
   ```

4. Create search indexes (run once in Neon SQL editor):
   ```bash
   # See src/db/seed-search-indexes.sql
   ```

5. Start the dev server:
   ```bash
   npm run dev
   ```

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Production build |
| `npm run start` | Start production server |
| `npm run db:push` | Push schema changes to Neon |
| `npm run db:studio` | Open Drizzle Studio |
| `npm run db:generate` | Generate migration files |

## Project Structure

```
src/
├── app/
│   ├── layout.tsx                  # Root layout with nav
│   ├── page.tsx                    # Home — recipe grid with search/filters
│   ├── recipes/
│   │   ├── [id]/page.tsx           # Recipe detail view
│   │   └── new/page.tsx            # Add recipe form
│   └── api/
│       ├── recipes/
│       │   ├── route.ts            # GET (list/search) + POST (create)
│       │   └── [id]/route.ts       # GET + PUT + DELETE
│       └── parse/route.ts          # AI parsing endpoint
├── db/
│   ├── schema.ts                   # Drizzle table definitions
│   ├── index.ts                    # Database client
│   └── seed-search-indexes.sql     # FTS + trigram indexes
├── lib/
│   ├── ai/
│   │   ├── provider.ts             # AI provider interface + factory
│   │   ├── groq.ts                 # Groq implementation
│   │   ├── anthropic.ts            # Claude implementation
│   │   └── parse-prompt.ts         # Shared prompt template
│   ├── ingredients.ts              # Normalization + dedup
│   └── types.ts                    # Shared types
└── components/
    ├── RecipeCard.tsx
    ├── RecipeDetail.tsx
    ├── SearchBar.tsx
    ├── AddRecipeForm.tsx
    └── FilterChips.tsx
```

## Recipe Sources

- **Web URLs** — scrapes HTML, extracts JSON-LD structured data, falls back to stripping HTML
- **Instagram** — extracts post caption from embedded JSON or og:meta tags, pulls thumbnail
- **Photos** — sends base64-encoded image to vision model for parsing
- **Manual** — paste or type recipe text directly

## Deployment

Deploy to Vercel and set the following environment variables:

- `DATABASE_URL`
- `AI_PROVIDER`
- `GROQ_API_KEY`
- `API_SECRET_KEY`
