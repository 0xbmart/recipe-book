-- Enable trigram extension for fuzzy matching
CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- Full-text search on recipe title + description
CREATE INDEX idx_recipes_fts ON recipes
  USING GIN (to_tsvector('english', title || ' ' || coalesce(description, '')));

-- Trigram index on ingredient names for fuzzy dedup matching
CREATE INDEX idx_ingredients_name_trgm ON ingredients
  USING GIN (name gin_trgm_ops);

-- Standard index for ingredient lookups by name
CREATE INDEX idx_ingredients_name ON ingredients (name);

-- Indexes on the join table for fast joins
CREATE INDEX idx_recipe_ingredients_recipe ON recipe_ingredients (recipe_id);
CREATE INDEX idx_recipe_ingredients_ingredient ON recipe_ingredients (ingredient_id);
