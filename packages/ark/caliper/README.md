# @isbatak/ark-caliper

Headless React parts for Caliper, which draws dimension lines, hatching and outlines over live UI. The parts set
`data-caliper-*` attributes and positions, add no styles, and take a `render` prop.

For styles, bind them to the [`@isbatak/panda-caliper`](../../panda/caliper) recipe. Docs:
https://labs.isbatak.dev/tools/caliper

## Installation

```sh
pnpm add @isbatak/ark-caliper @zag-js/react@next
```

## Usage

```tsx
import { Caliper } from "@isbatak/ark-caliper/react"

;<Caliper.Frame magnify={2}>
  <Caliper.Subject>
    <Card />
  </Caliper.Subject>
  <Caliper.Dimension placement="top" render={(props, state) => <div {...props} data-axis={state.axis} />} />
</Caliper.Frame>
```

## License

MIT
