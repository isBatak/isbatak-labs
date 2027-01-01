# @isbatak/panda-ds

[Panda CSS](https://panda-css.com) design system with Chakra-style tokens, recipes and slot recipes, built with
`panda lib`.

## Installation

```sh
pnpm add @isbatak/panda-ds
```

## Usage

```ts
import { defineConfig } from "@pandacss/dev"

export default defineConfig({
  designSystem: "@isbatak/panda-ds",
  preflight: true,
  include: ["./src/**/*.{ts,tsx}"],
})
```

Styles are imported from the package itself:

```tsx
import { css } from "@isbatak/panda-ds/css"
import { button } from "@isbatak/panda-ds/recipes"
```

Also exported: `/patterns`, `/jsx`, `/tokens`, the raw theme from `/theme` and radius presets from `/radius`.

## Rules for coding agents

The package ships guides for coding agents: a catalog of recipes and tokens, how to style with them, and visual rules
such as how to align elements. They all start from
[`SKILL.md`](https://github.com/isBatak/isbatak-labs/blob/main/packages/panda/ds/skills/panda-ds/SKILL.md). To point
your agent at it, add the `agentRules` plugin:

```ts
import { agentRules } from "@isbatak/panda-ds/agents"
import { defineConfig } from "@pandacss/dev"

export default defineConfig({
  designSystem: "@isbatak/panda-ds",
  plugins: [agentRules()],
})
```

The next `panda codegen` adds a short section to the `AGENTS.md` next to your Panda config, or creates the file. The
section tells your agent to use the `panda-ds` skill if it's installed, or to read the same `SKILL.md` from
`node_modules` if it isn't, so the guides load only once. The copy in `node_modules` updates with the package; update an
installed skill separately. The plugin only touches its own section, and puts it back if you delete it. To stop that,
remove the plugin first.

To set it up by hand, skip the plugin and paste this into your `AGENTS.md`:

```md
## Design system

Before you write or change UI, use the `panda-ds` skill. If you don't have it, read
`node_modules/@isbatak/panda-ds/skills/panda-ds/SKILL.md` instead. Follow the guides it links that your change needs,
including the visual rules.
```

## Components

Styled components built on this design system and [Zag](https://zagjs.com) machines live in framework packages under
`packages/ui/*`, starting with `packages/ui/react`.

## License

MIT © Ivica Batinic
