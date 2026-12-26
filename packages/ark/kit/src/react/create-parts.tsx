import type { Service } from "@zag-js/core"
import { mergeProps } from "@zag-js/react"
import { type Context, createContext, type ReactElement, type ReactNode, useContext, useRef } from "react"
import { createController, type PartsController, useController } from "./controller"
import { type ApiOf, type MachinePrimitive, nameOf, type OwnOf, type Primitive } from "./define-primitive"
import type { AnyTrait, PartPatch, PartPatchInput, PartPatches, Scope, TraitProps } from "./define-trait"
import { capitalize, pascal, split, useRenderedPart } from "./render-part"
import type { AnyRecord, ElementProps, PartElement, PartName, PartPropsOf, PartStateOf } from "./types"
import { scopesOf } from "./use-primitive"

export interface PartConfig<Api, P> {
  tag: PartElement
  /** The part's own props. Defaults to the list the source exports as `<part>Props`, such as `itemProps`. */
  props?: readonly (keyof P)[]
  /** Shares this part's own props with the parts inside it that name it in `from`, such as an item's `value`. */
  scope?: true
  /** The part around this one whose own props it takes, such as `"item"` for an item's trigger. */
  from?: string
  /** Its own props outside the part in `from`, which otherwise throws, such as a calendar's default `view`. */
  fallback?: { [K in keyof P]?: unknown }
  resolve?: (own: P, api: Api) => P
  children?: (api: Api, props: P) => ReactNode
}

export type TagsConfig<Api, D> = {
  [K in keyof D]: K extends "root"
    ? PartElement | { tag: PartElement }
    : K extends PartName<Api> & string
      ? PartElement | PartConfig<Api, PartPropsOf<Api, K>>
      : never
}

type ListedIn<M, K extends string> = M extends { [P in `${K}Props`]: readonly (infer Key extends PropertyKey)[] }
  ? Key
  : never

type KeysOf<M, K extends string, Def> = Def extends { props: readonly (infer Key extends PropertyKey)[] }
  ? Key
  : ListedIn<M, K>

type TagOf<Def> = Def extends { tag: infer T extends PartElement } ? T : Def extends PartElement ? Def : never

type PartOwn<M, K extends string, Def> = Pick<
  PartPropsOf<ApiOf<M>, K>,
  KeysOf<M, K, Def> & keyof PartPropsOf<ApiOf<M>, K>
>

type ScopedPart<D> = { [K in keyof D & string]: D[K] extends { scope: true } ? K : never }[keyof D & string]

type Component<P> = (props: P) => ReactElement | null

/** The service behind a primitive: the Zag service of a machine, the controller, or nothing for a static api. */
export type ServiceOf<M> =
  M extends MachinePrimitive<infer S> ? Service<S> : M extends { create: () => infer C } ? C : undefined

/** What `Parts.use` returns and `Parts.RootProvider` takes. */
export type ScopeOf<M> = Scope<ApiOf<M>, ServiceOf<M>>

type RootOf<M, D, Extra> = D extends { root: infer R }
  ? Component<ElementProps<TagOf<R>, Extra, PartStateOf<ApiOf<M>, "root">>>
  : Component<Extra & { children?: ReactNode }>

type WithController<M> = {
  /** The value of `createController`, to call the api from outside. */
  controller?: PartsController<ApiOf<M>> | undefined
}

type WithParts<D> = {
  /** Patches the parts inside by name: props, a ref or a wrapper. */
  parts?: PartPatches<keyof D & string> | undefined
}

export type Parts<M, D, T extends readonly AnyTrait[] = []> = {
  /** Starts the machine or controller and shares it with the parts inside. `parts` patches them, `root` too. */
  Root: RootOf<M, D, OwnOf<M> & TraitProps<T> & WithParts<D> & WithController<M>>
  /** `Root` for a scope from `use`, when the component above needs the api, such as to link a submenu. */
  RootProvider: RootOf<M, D, { value: ScopeOf<M> } & TraitProps<T> & WithParts<D>>
  /**
   * Patches the parts below it, up to the next `Root` of these parts: props, a ref, another getter, an unmount or a
   * wrapper. Patches from traits come first, then the outer `PartProps`, then the inner one, then the user's props.
   */
  PartProps: Component<{ parts: PartPatches<keyof D & string>; children?: ReactNode }>
  /** Starts the machine or controller with the traits' input and returns its `api` and `service`. */
  use: (props?: OwnOf<M>) => ScopeOf<M>
  /** A handle to pass as `Root`'s `controller`, to call the api from outside, such as from a shortcut or a store. */
  createController: () => PartsController<ApiOf<M>, ServiceOf<M>>
  /** The scope of the nearest `Root`, the standalone api outside one, or `undefined`. */
  useContext: () => ScopeOf<M> | undefined
  /** Renders from the api of the nearest `Root`. */
  Context: Component<{ children: (api: ApiOf<M>) => ReactNode }>
} & {
  [K in ScopedPart<D> as `${Capitalize<K>}Context`]: Component<{
    children: (state: PartStateOf<ApiOf<M>, K>) => ReactNode
  }>
} & {
  [K in ScopedPart<D> as `use${Capitalize<K>}Context`]: () => PartStateOf<ApiOf<M>, K>
} & {
  [K in Exclude<keyof D, "root"> & string as Capitalize<K>]: Component<
    ElementProps<TagOf<D[K]>, PartOwn<M, K, D[K]>, PartStateOf<ApiOf<M>, K>>
  >
}

interface Rooted extends Scope<AnyRecord, unknown> {
  parent: Scope<AnyRecord, unknown> | undefined
  states: unknown[]
  patches: Record<string, PartPatchInput[]>
}

const dev = (globalThis as { process?: { env?: { NODE_ENV?: string } } }).process?.env?.NODE_ENV !== "production"

function withPatches(patches: Record<string, PartPatchInput[]>, parts: PartPatches | undefined) {
  if (!parts) return patches
  const next = { ...patches }
  for (const [part, patch] of Object.entries(parts)) if (patch) next[part] = [...(next[part] ?? []), patch]
  return next
}

/**
 * Every part of a primitive as a component. `source` is a Zag machine module, such as `@zag-js/checkbox`, or a
 * primitive from `definePrimitive`. `Root` starts the machine or controller and shares the api with the parts inside
 * it. Each entry in `tags` becomes a component named in Pascal case that renders `ark.<tag>`, or the component given
 * as `tag`, with `api.get<Part>Props(props)` merged into the user's props and `api.get<Part>State` as its render
 * state. Without a `root` tag, `Root` renders only its children.
 *
 * A part's own props are the ones the source lists under its name, such as `itemProps` for `item`. Give `props` when it
 * has no such list.
 *
 * A part with `scope` shares its own props with the parts that name it in `from`, so an item's trigger needs no `value`
 * of its own, and gets a `<Part>Context` that renders from its state and a `use<Part>Context` that returns it.
 *
 * `traits` compose more behaviour into `Root` and the parts, such as `presence`, `field`, `locale` or `submenu`; see
 * `defineTrait`.
 *
 * @example
 * const Checkbox = createParts(checkbox, { root: "label", control: "div", label: "span" }, [locale, field()])
 */
export function createParts<
  M extends Primitive,
  D extends TagsConfig<ApiOf<M>, D>,
  const T extends readonly AnyTrait[] = [],
>(source: M, tags: D & TagsConfig<ApiOf<M>, D>, traits: T = [] as unknown as T): Parts<M, D, T> {
  const name = pascal(nameOf(source))
  const { useScope, standalone } = scopesOf(source)
  const ScopeContext = createContext<Rooted | null>(null)
  const traitKeys = traits.flatMap((trait) => trait.props ?? [])
  if (dev) {
    const claimed = new Map<string, string>()
    for (const trait of traits) {
      for (const key of trait.props ?? []) {
        const other = claimed.get(key)
        if (other)
          console.warn(`[ark-kit] ${name}: traits "${other}" and "${trait.name}" both take the \`${key}\` prop.`)
        else claimed.set(key, trait.name)
      }
    }
  }
  const definitions = tags as Record<string, PartElement | PartConfig<AnyRecord, AnyRecord>>
  const rootDef = definitions.root
  const rootTag =
    rootDef === undefined ? undefined : typeof rootDef === "object" && "tag" in rootDef ? rootDef.tag : rootDef
  const standaloneRooted: Rooted | undefined = standalone && {
    ...standalone,
    parent: undefined,
    states: [],
    patches: {},
  }

  const partScopes = new Map<string, Context<AnyRecord | null>>()
  for (const [part, def] of Object.entries(definitions)) {
    if (typeof def === "object" && "tag" in def && def.scope)
      partScopes.set(part, createContext<AnyRecord | null>(null))
  }

  function usePartScope(from: string, user: string, fallback?: AnyRecord) {
    const context = partScopes.get(from)
    if (!context) throw new Error(`${name}.${user} takes its props from \`${from}\`, which has no \`scope\``)
    const scope = useContext(context) ?? fallback
    if (!scope) throw new Error(`${name}.${user} must be inside ${name}.${capitalize(from)}`)
    return scope
  }

  function useInput(own: AnyRecord, traitProps: AnyRecord) {
    const input: AnyRecord = {}
    for (const trait of traits) Object.assign(input, trait.useInput?.({ ...traitProps, ...own }))
    return useScope(mergeProps(input, own))
  }

  function useRooted(scope: Scope<AnyRecord, unknown>, props: AnyRecord, parts: PartPatches | undefined): Rooted {
    const parent = useContext(ScopeContext) ?? undefined
    const states = traits.map((trait) => trait.useScope?.({ ...scope, parent, props }))
    // Patches stop at a Root: a nested Root of the same parts, such as a submenu, starts with its own.
    return { ...scope, parent, states, patches: withPatches({}, parts) }
  }

  function patchesOf(part: string, rooted: Rooted, props: AnyRecord) {
    const patches: PartPatch[] = []
    traits.forEach((trait, index) => {
      const patch = trait.part?.(part, { ...rooted, props, state: rooted.states[index] })
      if (patch) patches.push(patch)
    })
    for (const input of rooted.patches[part] ?? []) {
      const patch = typeof input === "function" ? input(props) : input
      if (patch) patches.push(patch)
    }
    if (dev && patches.filter((patch) => patch.getProps).length > 1) {
      console.warn(`[ark-kit] ${name}.${capitalize(part)}: more than one patch replaces its getter; the last one wins.`)
    }
    return patches
  }

  function useProvided(rooted: Rooted, props: AnyRecord, own: AnyRecord, local: AnyRecord) {
    let node: ReactNode = rootTag
      ? useRenderedPart(rooted.api, "root", rootTag, own, local, undefined, patchesOf("root", rooted, own))
      : local.children
    for (let index = traits.length - 1; index >= 0; index--) {
      const trait = traits[index]!
      if (trait.provide) node = trait.provide(node, { ...rooted, props, state: rooted.states[index] })
    }
    return <ScopeContext.Provider value={rooted}>{node}</ScopeContext.Provider>
  }

  function use(props: AnyRecord = {}) {
    return useInput(props, {})
  }

  function onControllerConflict() {
    if (dev) console.warn(`[ark-kit] ${name}: one controller drives two Roots; the last one wins.`)
  }

  function Root({ parts: partPatches, controller, ...props }: AnyRecord) {
    const [own, rest] = split(props, source.props)
    const [traitProps, local] = split(rest, traitKeys)
    const rooted = useRooted(useInput(own, traitProps), traitProps, partPatches)
    useController(controller, useRef(null), rooted, onControllerConflict)
    return useProvided(rooted, traitProps, own, local)
  }
  Root.displayName = `${name}Root`

  function RootProvider({ value, parts: partPatches, ...props }: AnyRecord) {
    const [traitProps, local] = split(props, traitKeys)
    const rooted = useRooted(value, traitProps, partPatches)
    return useProvided(rooted, traitProps, {}, local)
  }
  RootProvider.displayName = `${name}RootProvider`

  function useRootedContext() {
    return useContext(ScopeContext) ?? standaloneRooted
  }

  function PartProps({ parts: partPatches, children }: { parts: PartPatches; children?: ReactNode }) {
    const rooted = useRootedContext()
    if (!rooted) throw new Error(`${name}.PartProps must be inside ${name}.Root`)
    const value = { ...rooted, patches: withPatches(rooted.patches, partPatches) }
    return <ScopeContext.Provider value={value}>{children}</ScopeContext.Provider>
  }
  PartProps.displayName = `${name}PartProps`

  function RootContext({ children }: { children: (api: AnyRecord) => ReactNode }) {
    const rooted = useRootedContext()
    if (!rooted) throw new Error(`${name}.Context must be inside ${name}.Root`)
    return children(rooted.api)
  }
  RootContext.displayName = `${name}Context`

  const parts: AnyRecord = {
    Root,
    RootProvider,
    PartProps,
    Context: RootContext,
    use,
    createController,
    useContext: useRootedContext,
  }
  for (const [part, def] of Object.entries(definitions)) {
    if (part === "root") continue
    const config: PartConfig<AnyRecord, AnyRecord> = typeof def === "object" && "tag" in def ? def : { tag: def }
    const listed = (source as AnyRecord)[`${part}Props`]
    const { tag, props: keys = Array.isArray(listed) ? listed : undefined, from, fallback, resolve, children } = config
    const PartScope = partScopes.get(part)
    const Part = (props: AnyRecord) => {
      const rooted = useRootedContext()
      if (!rooted) throw new Error(`${name}.${capitalize(part)} must be inside ${name}.Root`)
      const [ownProps, local] = split(props, keys)
      const own = from ? { ...usePartScope(from, capitalize(part), fallback), ...ownProps } : ownProps
      const resolved = resolve ? resolve(own, rooted.api) : own
      const extra = children?.(rooted.api, resolved)
      const node = useRenderedPart(rooted.api, part, tag, resolved, local, extra, patchesOf(part, rooted, resolved))
      return PartScope ? <PartScope.Provider value={resolved}>{node}</PartScope.Provider> : node
    }
    Part.displayName = name + capitalize(part)
    parts[capitalize(part)] = Part
    if (PartScope) {
      const usePartContext = (): AnyRecord => {
        const rooted = useRootedContext()
        const scope = usePartScope(part, `${capitalize(part)}Context`)
        return rooted?.api[`get${capitalize(part)}State`]?.(scope) ?? {}
      }
      const PartContext = ({ children: render }: { children: (state: AnyRecord) => ReactNode }) =>
        render(usePartContext())
      PartContext.displayName = `${name}${capitalize(part)}Context`
      parts[`${capitalize(part)}Context`] = PartContext
      parts[`use${capitalize(part)}Context`] = usePartContext
    }
  }
  return parts as Parts<M, D, T>
}
