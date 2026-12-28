---
"@isbatak/ark-kit": minor
---

Parts compose like React components. `Parts.PartProps`, and the `parts` prop of `Root` and `RootProvider`, patch the
parts below them with props, a ref, another getter, an unmount or a wrapper, up to the next `Root` of the same parts.
`Parts.useMachine`, `Parts.RootProvider` and `Parts.useContext` start the machine above the parts or read it from below,
which is how a submenu is built, with `useSubmenu` linking it to its parent menu. `createParts` takes a list of traits
as its third argument for composition every `Root` needs: `defineTrait` writes one, with `useInput` and `useScope`
hooks, a `provide` wrapper and a `part` patch. The user's props win over a trait's, and event handlers from both run.
Built in are `locale`, `environment`, `field` (an Ark `Field` or `Fieldset`) and `presence` (`lazyMount`,
`unmountOnExit` and animations). A primitive whose anatomy has no root, such as `@zag-js/menu`, is named from its
anatomy's scope.
