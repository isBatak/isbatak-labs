# @isbatak/react-ui

React components, made from Zag machines with [`@isbatak/ark-kit`](../../ark/kit) and styled with the
[`@isbatak/panda-ds`](../../panda/ds) design system.

```tsx
import { Button } from "@isbatak/react-ui/button"
import { Tabs } from "@isbatak/react-ui/tabs"
```

Available: `accordion`, `badge`, `button`, `group`, `hover-card`, `icon`, `loader`, `menu`, `popover`, `radio-card`,
`segment-group`, `select`, `slider`, `spinner`, `switch`, `tabs`, `tooltip` and `tour`.

`button` also exports `IconButton`, `CloseButton` and `ButtonGroup`, which passes its `size` and `variant` to the
buttons inside it:

```tsx
<ButtonGroup size="sm" variant="outline" attached>
  <Button>Previous</Button>
  <Button loading>Next</Button>
</ButtonGroup>
```
