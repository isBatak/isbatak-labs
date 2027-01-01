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
section links to `SKILL.md` in `node_modules`, so your agent gets new guides when you update the package. The plugin
only touches its own section, and puts it back if you delete it. To stop that, remove the plugin first.

To set it up by hand, skip the plugin and paste this into your `AGENTS.md`:

```md
## Design system

Before you write or change UI, read `node_modules/@isbatak/panda-ds/skills/panda-ds/SKILL.md`. It links the guides for
this version, including the visual rules. Read the ones your change needs and follow them.
```

## Components

Styled components built on this design system and [Zag](https://zagjs.com) machines live in framework packages under
`packages/ui/*`, starting with `packages/ui/react`.

## License

MIT © Ivica Batinic
