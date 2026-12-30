# @isbatak/panda-lint-plugin

## 0.1.0

### Minor Changes

- e763e6e: First release of `@isbatak/panda-lint-plugin`: Panda CSS lint rules that run in both oxlint and ESLint, under
  the `@isbatak/panda` plugin name. It ships `prefer-color-opacity-modifier`, which flags a hand-written
  `color-mix(in oklab, {colors.x} N%, transparent)` and fixes it to Panda's opacity modifier, `{colors.x/N}` or `x/N`.
  ESLint users can turn every rule on with `configs.recommended`.

  It also ships `prefer-condition`, which flags a raw selector key such as `"& svg"` or `"&::before"` when a Panda
  condition covers it, and names the condition. Pass your own conditions with `createPandaLintPlugin({ conditions })`.
