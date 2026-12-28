# @isbatak/ark-wheel-picker

Unstyled wheel-picker components for React, Solid, Vue and Svelte, built on `@isbatak/zag-wheel-picker` and native
scroll snapping.

## Installation

```sh
pnpm add @isbatak/ark-wheel-picker @isbatak/ark-kit @zag-js/react@next
```

That is for React. In Vue, add `@zag-js/vue@next` in place of `@zag-js/react@next`; in Svelte, `@zag-js/svelte@next`; in
Solid 2, `@zag-js/solid@next` and `@solidjs/web`.

## Usage

```tsx
import { WheelPicker } from "@isbatak/ark-wheel-picker/react"
```

Also available from `/solid`, `/vue` and `/svelte`. Parts: `Root`, `RootProvider`, `Label`, `Control`, `Viewport`,
`ItemGroup`, `Item`, `Highlight`, `HiddenInput` and `Context`, plus `useWheelPicker` and `useWheelPickerContext`.

`useWheelPicker` returns `{ api, service }`. In Vue, `api` is a computed ref: `api.value.…`. In Solid, it is an
accessor: `api().…`.

## License

MIT © Ivica Batinic
