# @isbatak/ark-masonry

Unstyled masonry components for React, Solid, Vue and Svelte, built on `@isbatak/zag-masonry`.

## Installation

```sh
pnpm add @isbatak/ark-masonry @isbatak/ark-kit @zag-js/react@next
```

That is for React. In Vue, Solid and Svelte the parts are built on Ark UI, so add `@ark-ui/<framework>` and
`@zag-js/<framework>` instead.

## Usage

```tsx
import { Masonry } from "@isbatak/ark-masonry/react"

;<Masonry.Root columns={3} gap={16}>
  <Masonry.Item value="1">…</Masonry.Item>
  <Masonry.Item value="2" span={2}>
    …
  </Masonry.Item>
</Masonry.Root>
```

Also available from `/solid`, `/vue` and `/svelte`. Parts: `Root`, `RootProvider`, `Item` and `Context`, plus
`useMasonry` and `useMasonryContext`.

In React, `useMasonry` returns `{ api, service }`.

## License

MIT © Ivica Batinic
