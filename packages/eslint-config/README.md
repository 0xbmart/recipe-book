# @recipe-book/eslint-config

Shared ESLint 9 flat config for the Recipe Book monorepo.

## Available Configs

| Export | Contents |
|--------|----------|
| `./base` | TypeScript ESLint recommended rules |

## Usage

```javascript
// eslint.config.mjs
export { default } from "@recipe-book/eslint-config/base";
```

To extend with additional rules:

```javascript
// eslint.config.mjs
import base from "@recipe-book/eslint-config/base";

export default [
  ...base,
  { ignores: ["some-dir/"] },
];
```
