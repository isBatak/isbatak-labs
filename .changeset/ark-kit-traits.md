---
"@isbatak/ark-kit": minor
---

`createParts` takes a list of traits as its third argument, to compose behaviour into `Root` and the parts the way Ark's
own components do. `defineTrait` writes one: `input` passes props to the machine from a context, `scope` keeps state for
the parts, `provide` wraps `Root`, and `part` changes any part with props, a ref, another getter, an unmount or a
wrapper. Built in are `locale`, `environment`, `field` (an Ark `Field` or `Fieldset`), `presence` (`lazyMount`,
`unmountOnExit` and animations) and `submenu` (a `Root` nested in another one). Every `createParts` result also has
`use`, `RootProvider` and `useContext` to start the machine above the parts or read it from below, and a primitive whose
anatomy has no root, such as `@zag-js/menu`, is named from its anatomy's scope.
