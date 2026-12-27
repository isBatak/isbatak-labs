import type { Service } from "@zag-js/core"
import type { MachinePrimitive } from "./define-primitive"

type ListedIn<M, K extends string> = M extends { [P in `${K}Props`]: readonly (infer Key extends PropertyKey)[] }
  ? Key
  : never

/** The names of a part's own props: the list in its definition, or the one the source exports. */
export type PartKeys<M, K extends string, Def> = Def extends { props: readonly (infer Key extends PropertyKey)[] }
  ? Key
  : ListedIn<M, K>

export type ScopedPart<D> = { [K in keyof D & string]: D[K] extends { scope: true } ? K : never }[keyof D & string]

/** The service behind a primitive: the Zag service of a machine, the controller, or nothing for a static api. */
export type ServiceOf<M> =
  M extends MachinePrimitive<infer S> ? Service<S> : M extends { create: () => infer C } ? C : undefined
