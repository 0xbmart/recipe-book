# @recipe-book/typescript-config

Shared TypeScript configuration base files for the Recipe Book monorepo.

## Available Configs

| Config | Use Case |
|--------|----------|
| `base.json` | Shared compiler options (strict, ES2017 target, bundler resolution) |
| `nextjs.json` | Extends base with Next.js plugin, JSX, DOM libs |
| `expo.json` | Extends base with React Native JSX |

## Usage

```json
{
  "extends": "@recipe-book/typescript-config/nextjs.json",
  "compilerOptions": {
    "paths": {
      "@/*": ["./src/*"]
    }
  }
}
```
