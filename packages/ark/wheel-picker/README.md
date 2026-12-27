# @isbatak/ark-wheel-picker

Unstyled wheel-picker components for React, Solid, Vue and Svelte, built on `@isbatak/zag-wheel-picker` and native
scroll snapping.

## Installation

```sh
pnpm add @isbatak/ark-wheel-picker @isbatak/ark-kit @zag-js/react@next
```

That is for React. In Vue, Solid and Svelte the parts are built on Ark UI, so add `@ark-ui/<framework>` and
`@zag-js/<framework>` instead.

## Usage

```tsx
import { WheelPicker } from "@isbatak/ark-wheel-picker/react"
```

Also available from `/solid`, `/vue` and `/svelte`. Parts: `Root`, `RootProvider`, `Label`, `Control`, `Viewport`,
`ItemGroup`, `Item`, `Highlight`, `HiddenInput` and `Context`, plus `useWheelPicker` and `useWheelPickerContext`.

In React, `useWheelPicker` returns `{ api, service }`.

## License

MIT © Ivica Batinic
