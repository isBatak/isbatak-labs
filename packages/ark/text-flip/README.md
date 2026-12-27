# @isbatak/ark-text-flip

Unstyled text flip components for React, Solid, Vue and Svelte, built on `@isbatak/zag-text-flip`.

## Installation

```sh
pnpm add @isbatak/ark-text-flip @isbatak/ark-kit @zag-js/react@next
```

That is for React. In Solid 2, add `@zag-js/solid@next` and `@solidjs/web` in place of `@zag-js/react@next`. In Vue and
Svelte the parts are built on Ark UI, so add `@ark-ui/<framework>` and `@zag-js/<framework>` instead.

## Usage

```tsx
import { TextFlip } from "@isbatak/ark-text-flip/react"

;<TextFlip.Root interval={2000}>
  <TextFlip.Item index={0}>React</TextFlip.Item>
  <TextFlip.Item index={1}>Vue</TextFlip.Item>
  <TextFlip.Item index={2}>Svelte</TextFlip.Item>
</TextFlip.Root>
```

Also available from `/solid`, `/vue` and `/svelte`. Parts: `Root`, `RootProvider`, `Item` and `Context`, plus
`useTextFlip` and `useTextFlipContext`.

In React and Solid, `useTextFlip` returns `{ api, service }`. In Solid, `api` is an accessor: `api().…`.

## License

MIT © Ivica Batinic
