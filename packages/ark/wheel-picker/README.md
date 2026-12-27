# @isbatak/ark-wheel-picker

Unstyled wheel-picker components for React, Solid, Vue and Svelte, built on `@isbatak/zag-wheel-picker` and native
scroll snapping.

## Installation

```sh
pnpm add @isbatak/ark-wheel-picker @isbatak/ark-kit @zag-js/react@next
```

That is for React. In Solid 2, add `@zag-js/solid@next` and `@solidjs/web` in place of `@zag-js/react@next`. In Vue and
Svelte the parts are built on Ark UI, so add `@ark-ui/<framework>` and `@zag-js/<framework>` instead.

## Usage

```tsx
import { WheelPicker } from "@isbatak/ark-wheel-picker/react"
```

Also available from `/solid`, `/vue` and `/svelte`. Parts: `Root`, `RootProvider`, `Label`, `Control`, `Viewport`,
`ItemGroup`, `Item`, `Highlight`, `HiddenInput` and `Context`, plus `useWheelPicker` and `useWheelPickerContext`.

In React and Solid, `useWheelPicker` returns `{ api, service }`. In Solid, `api` is an accessor: `api().…`.

## License

MIT © Ivica Batinic
