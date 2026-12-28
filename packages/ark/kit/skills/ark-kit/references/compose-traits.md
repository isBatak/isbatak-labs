# Compose parts

Everything that composes into the parts is React. Reach for the pieces in this order:

1. **`PartProps` or the `parts` prop** for a one-off change to some parts: props, a ref, another getter, an unmount or a
   wrapper. It stops at the next `Root` of the same parts.
2. **`useMachine`, `RootProvider` and `useContext`** to build a component of your own around the parts, such as a
   submenu:

   ```tsx
   function MenuSub({ children, ...props }: Omit<ComponentProps<typeof Menu.Root>, "parts">) {
     const parent = Menu.useContext()
     const menu = Menu.useMachine(props)
     return (
       <Menu.RootProvider value={menu} parts={useSubmenu(parent, menu)}>
         {children}
       </Menu.RootProvider>
     )
   }
   ```

3. **`createController`** to call the api from code that is not around or inside `Root`, such as a shortcut. Pass it as
   `Root`'s `controller` and call `controller.api?.setValue(…)`.
4. **A trait** when every `Root` of a component needs the same composition: the third argument of `createParts`.

## Built-in traits

Components read the locale, the environment and the field they sit in through traits. Add them to every machine that
takes `dir`, `getRootNode` or `field`:

```tsx
const Checkbox = createParts(checkbox, tags, [
  locale,
  environment,
  field({ ids: (ids) => ({ label: ids.label, hiddenInput: ids.control }) }),
])
```

- `field`: map the field's `ids` to the ids the machine takes for its label and its control. The machine takes the
  field's state and descriptions through its `field` prop. The field itself is `@zag-js/field` with `provideField`.
- `presence({ parts, gate, controls, present })`: `parts` animate in and out, `gate` parts only unmount with the first
  one (a positioner), `controls` parts point at it with `aria-controls` (a trigger), and `present` reads whether it is
  open from the api (`api.open` by default).
- `eachPresence({ part, present })`: for a part that repeats, such as a tab's content. `present` also gets its own
  props.
- `mount({ part, visible })`: for a machine that animates its own part, such as a collapsible.
- `eachCollapsible({ item, content, controls, open })`: animates the height of a part that repeats, such as an
  accordion's items. `open` reads whether one is open from the api and the item's props.

## Write a trait

| Stage                    | Runs                                                  | Returns                                               |
| ------------------------ | ----------------------------------------------------- | ----------------------------------------------------- |
| `useInput(props)`        | in `Root` and `useMachine`, before the machine starts | machine props; the user's win, handlers from both run |
| `useScope(ctx)`          | in `Root` and `RootProvider`, once the api exists     | state for the parts                                   |
| `provide(children, ctx)` | around what `Root` renders                            | a node                                                |
| `part(name, ctx)`        | in every part, `Root` included                        | `{ props, ref, getProps, unmount, wrap }` or nothing  |

- `useInput` and `useScope` are hooks: they run on every render, in the order the traits are listed. `part` may call
  hooks too, as long as only the part's name decides which.
- List the `Root` props the trait takes in `props`, and type them as the first type argument. Two traits must not take
  the same prop; development builds warn.
- `ctx.parent` is the scope of the nearest `Root` of the same parts.
- `part` gets `state` as `undefined` for a standalone part outside `Root`.
- Keep behaviour in the primitive. A trait only connects the primitive to React: contexts, providers and the DOM.

## Test it

Render the parts inside the provider the trait reads and assert on the DOM, and check the `Root` type takes the trait's
props with `expectTypeOf(Parts.Root).parameter(0).toHaveProperty("…")`.
