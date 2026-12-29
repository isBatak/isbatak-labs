# @isbatak/panda-lint-plugin

Panda CSS lint rules that run in both oxlint and ESLint. The plugin is named `@isbatak/panda`, so its rules are
`@isbatak/panda/<rule>`.

## oxlint

```json
{
  "jsPlugins": ["@isbatak/panda-lint-plugin"],
  "rules": {
    "@isbatak/panda/prefer-color-opacity-modifier": "error",
    "@isbatak/panda/prefer-condition": "warn"
  }
}
```

## ESLint (flat config)

```js
import pandaLint from "@isbatak/panda-lint-plugin"

export default [pandaLint.configs.recommended]
```

`configs.recommended` registers the plugin and turns every rule on as an error.

## Rules

| Rule                                           | Fix  | What it does                                                                                                                                    |
| ---------------------------------------------- | ---- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| `@isbatak/panda/prefer-color-opacity-modifier` | Code | Flags `color-mix(in <space>, {colors.x} N%, transparent)` and suggests `{colors.x/N}`, or `x/N` as a whole style prop value.                    |
| `@isbatak/panda/prefer-condition`              |      | Flags a raw selector key such as `"& svg"` or `"&::before"` that a Panda condition already covers, and names the condition: `_icon`, `_before`. |

`prefer-color-opacity-modifier` auto-fixes only the `oklab` form, because Panda's modifier mixes in oklab and compiles
to the same CSS. Other color spaces are reported without a fix.

`prefer-condition` has no fix, because a condition can match more than the selector it replaces: `_hidden` also covers
`data-hidden`. It knows the conditions of `@pandacss/preset-base`. To check against your own, build the plugin with
them:

```js
import { createPandaLintPlugin } from "@isbatak/panda-lint-plugin"

export default createPandaLintPlugin({
  conditions: { icon: "& :where(svg)", iconStart: "& :where([data-icon-start])" },
})
```

In oxlint, save that as a file and list its path in `jsPlugins`. The conditions you pass replace the built-in ones.

## In this repo

The root `.oxlintrc.json` loads the plugin through `oxlint-isbatak.mjs`, which passes it the conditions from the
`panda-ds` config, so every app and package gets the rules. Inside the repo the package exports `src/index.ts`, which
oxlint and ESLint import with Node's type stripping. Published, it exports the `dist/` build from `pnpm build`, because
Node won't strip types inside `node_modules`. Keep the code to erasable TypeScript (no enums, no namespaces) and import
local files with the `.ts` extension.

## Adding a rule

1. Write `src/rules/<name>.ts` with `defineRule` from `@oxlint/plugins`. Use `create(context)`, or oxlint's faster
   `createOnce`: `eslintCompatPlugin` in `src/index.ts` adds the `create` that ESLint needs.
2. Register it in `createPandaLintPlugin` in `src/index.ts` under `<name>`, and add it to `configs.recommended` if it
   should be on by default.
3. Put its cases in `tests/<name>.cases.ts` and run them through both `tests/oxlint.test.ts` and `tests/eslint.test.ts`.
4. Turn it on in the root `.oxlintrc.json` as `@isbatak/panda/<name>`, then run `pnpm exec oxlint` at the root to see
   what it reports across the repo before you pick `error` or `warn`.
