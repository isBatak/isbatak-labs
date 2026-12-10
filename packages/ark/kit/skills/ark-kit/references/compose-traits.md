# Compose parts

Everything that composes into the parts is React. Reach for the pieces in this order:

1. **`PartProps` or the `parts` prop** for a one-off change to some parts: props, a ref, another getter, an unmount or a
   wrapper. It stops at the next `Root` of the same parts.
2. **`use`, `RootProvider` and `useContext`** to build a component of your own around the parts, such as a submenu:

   ```tsx
   function MenuSub({ children, ...props }: Omit<ComponentProps<typeof Menu.Root>, "parts">) {
     const parent = Menu.useContext()
     const menu = Menu.use(props)
     return (
       <Menu.RootProvider value={menu} parts={useSubmenu(parent, menu)}>
         {children}
       </Menu.RootProvider>
     )
   }
   ```

3. **A trait** when every `Root` of a component needs the same composition: the third argument of `createParts`.

## Built-in traits

Ark's own components read the locale, the environment and the field they sit in. Add the same traits so yours do too:

```tsx
const Checkbox = createParts(checkbox, tags, [
  locale,
  environment,
  field({ ids: (ids) => ({ label: ids.label, hiddenInput: ids.control }), describe: "hiddenInput" }),
])
```

- `field`: map the field's `ids` to the ids the machine takes for its label and its control, and name the part that is
  the control in `describe`. It is a trait and not a patch from the field, because a Zag machine needs the ids and
  `disabled` as its own props: they reach every part's attributes, not only the control's.
- `presence({ parts, gate, present })`: `parts` animate in and out, `gate` parts only unmount with them (a positioner),
  `present` reads whether it is open from the api (`api.open` by default).

## Write a trait

| Stage                    | Runs                                              | Returns                                              |
| ------------------------ | ------------------------------------------------- | ---------------------------------------------------- |
| `useInput(props)`        | in `Root` and `use`, before the machine starts    | machine props; the user's props win                  |
| `useScope(ctx)`          | in `Root` and `RootProvider`, once the api exists | state for the parts                                  |
| `provide(children, ctx)` | around what `Root` renders                        | a node                                               |
| `part(name, ctx)`        | in every part, `Root` included                    | `{ props, ref, getProps, unmount, wrap }` or nothing |

- `useInput` and `useScope` are hooks: they run on every render, in the order the traits are listed.
- List the `Root` props the trait takes in `props`, and type them as the first type argument. Two traits must not take
  the same prop; development builds warn.
- `ctx.parent` is the scope of the nearest `Root` of the same parts.
- `part` gets `state` as `undefined` for a standalone part outside `Root`.
- Keep behaviour in the primitive. A trait only connects the primitive to React: contexts, providers and the DOM.

## Test it

Render the parts inside the provider the trait reads and assert on the DOM, and check the `Root` type takes the trait's
props with `expectTypeOf(Parts.Root).parameter(0).toHaveProperty("…")`.
