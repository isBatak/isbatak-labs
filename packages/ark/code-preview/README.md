# @isbatak/ark-code-preview

Unstyled code preview components for React, Solid, Vue and Svelte, built on Zag.js.

## Installation

```sh
pnpm add @isbatak/ark-code-preview @isbatak/ark-kit @zag-js/react@next
```

That is for React. In Vue, add `@zag-js/vue@next` in place of `@zag-js/react@next`; in Solid 2, `@zag-js/solid@next` and
`@solidjs/web`. In Svelte the parts are built on Ark UI, so add `@ark-ui/svelte` and `@zag-js/svelte` instead.

## Usage

```tsx
import { CodePreview } from "@isbatak/ark-code-preview/react"

;<CodePreview.Root code={source}>
  <CodePreview.Stage>
    <CodePreview.Preview>…</CodePreview.Preview>
    <CodePreview.Resizer />
  </CodePreview.Stage>
  <CodePreview.Toolbar>
    <CodePreview.Trigger>Code</CodePreview.Trigger>
    <CodePreview.ThemeTrigger />
    <CodePreview.DirTrigger />
    <CodePreview.CopyTrigger>Copy</CodePreview.CopyTrigger>
  </CodePreview.Toolbar>
  <CodePreview.Content>…</CodePreview.Content>
</CodePreview.Root>
```

Also available from `/solid`, `/vue` and `/svelte`. Parts: `Root`, `RootProvider`, `Stage`, `Preview`, `Resizer`,
`Content`, `Toolbar`, `Trigger`, `ThemeTrigger`, `DirTrigger`, `CopyTrigger` and `Context`, plus `useCodePreview` and
`useCodePreviewContext`. `Preview` wraps its children in a `LocaleProvider`, so `DirTrigger` flips the components inside
it to right-to-left. The anatomy is exported from `/anatomy`.

In React, Vue and Solid, `useCodePreview` returns `{ api, service }`. In Vue, `api` is a computed ref: `api.value.…`. In
Solid, it is an accessor: `api().…`.

## License

MIT © Ivica Batinic
