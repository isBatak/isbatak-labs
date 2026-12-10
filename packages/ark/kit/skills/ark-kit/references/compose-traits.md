# Compose traits

A trait adds behaviour around a primitive without touching it: what the machine reads from React context, state the
parts share, providers around `Root`, and changes to single parts. Pass traits as the third argument of `createParts`.

## Use the built-in traits for Ark parity

Ark's own components read the locale, the environment and the field they sit in. Add the same traits so yours do too:

```tsx
const Checkbox = createParts(checkbox, tags, [
  locale,
  environment,
  field({ ids: (ids) => ({ label: ids.label, hiddenInput: ids.control }), describe: "hiddenInput" }),
])
```

- `field`: map the field's `ids` to the ids the machine takes for its label and its control, and name the part that is
  the control in `describe`.
- `presence({ parts, gate, present })`: `parts` animate in and out, `gate` parts only unmount with them (a positioner),
  `present` reads whether it is open from the api (`api.open` by default).
- `submenu({ part })`: for `@zag-js/menu` and machines with the same `setParent`, `setChild` and
  `getTriggerItemProps(childApi)`. The trigger item goes inside the submenu's `Root`.

## Write a trait

Reach for `defineTrait` when a component needs something from around it, such as a group, a form or a parent of the same
kind, instead of a wrapper component per part:

| Stage                    | Runs                                              | Returns                                              |
| ------------------------ | ------------------------------------------------- | ---------------------------------------------------- |
| `input(props)`           | in `Root` and `use`, before the machine starts    | machine props; the user's props win                  |
| `scope(ctx)`             | in `Root` and `RootProvider`, once the api exists | state for the parts                                  |
| `provide(children, ctx)` | around what `Root` renders                        | a node                                               |
| `part(name, ctx)`        | in every part, `Root` included                    | `{ props, ref, getProps, unmount, wrap }` or nothing |

- `input` and `scope` may call hooks: they run on every render, in the order the traits are listed.
- List the `Root` props the trait takes in `props`, and type them as the first type argument.
- `ctx.parent` is the scope of the nearest `Root` of the same parts: use it to link nested instances.
- `part` gets `state` as `undefined` for a standalone part outside `Root`.
- Keep behaviour in the primitive. A trait only connects the primitive to React: contexts, providers and the DOM.

## Test it

Render the parts inside the provider the trait reads and assert on the DOM, and check the `Root` type takes the trait's
props with `expectTypeOf(Parts.Root).parameter(0).toHaveProperty("…")`.
