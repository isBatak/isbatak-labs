import type { Service } from "@zag-js/core"
import { createContext, type ReactElement, type ReactNode, useContext } from "react"
import { type ApiOf, type MachinePrimitive, nameOf, type OwnOf, type Primitive } from "./define-primitive"
import type { AnyTrait, PartPatch, PartPatchInput, PartPatches, Scope, TraitProps } from "./define-trait"
import { capitalize, pascal, renderPart, split } from "./render-part"
import type { AnyRecord, ElementProps, PartElement, PartName, PartPropsOf, PartStateOf } from "./types"
import { scopesOf } from "./use-primitive"

export interface PartConfig<Api, P> {
  tag: PartElement
  props?: readonly (keyof P)[]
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

type KeysOf<Def> = Def extends { props: readonly (infer K extends PropertyKey)[] } ? K : never

type TagOf<Def> = Def extends { tag: infer T extends PartElement } ? T : Def extends PartElement ? Def : never

type PartOwn<Api, K extends string, Def> = Pick<PartPropsOf<Api, K>, KeysOf<Def> & keyof PartPropsOf<Api, K>>

type Component<P> = (props: P) => ReactElement | null

/** The service behind a primitive: the Zag service of a machine, the controller, or nothing for a static api. */
export type ServiceOf<M> =
  M extends MachinePrimitive<infer S> ? Service<S> : M extends { create: () => infer C } ? C : undefined

/** What `Parts.use` returns and `Parts.RootProvider` takes. */
export type ScopeOf<M> = Scope<ApiOf<M>, ServiceOf<M>>

type RootOf<M, D, Extra> = D extends { root: infer R }
  ? Component<ElementProps<TagOf<R>, Extra, PartStateOf<ApiOf<M>, "root">>>
  : Component<Extra & { children?: ReactNode }>

type WithParts<D> = { parts?: PartPatches<keyof D & string> | undefined }

export type Parts<M, D, T extends readonly AnyTrait[] = []> = {
  /** Starts the machine or controller and shares it with the parts inside. `parts` patches them, `root` too. */
  Root: RootOf<M, D, OwnOf<M> & TraitProps<T> & WithParts<D>>
  /** `Root` for a scope from `use`, when the component above needs the api, such as to link a submenu. */
  RootProvider: RootOf<M, D, { value: ScopeOf<M> } & TraitProps<T> & WithParts<D>>
  /**
   * Patches the parts below it, up to the next `Root` of these parts: props, a ref, another getter, an unmount or a
   * wrapper. Patches from traits come first, then the outer `PartProps`, then the inner one, then the user's props.
   */
  PartProps: Component<{ parts: PartPatches<keyof D & string>; children?: ReactNode }>
  /** Starts the machine or controller with the traits' input and returns its `api` and `service`. */
  use: (props?: OwnOf<M>) => ScopeOf<M>
  /** The scope of the nearest `Root`, the standalone api outside one, or `undefined`. */
  useContext: () => ScopeOf<M> | undefined
} & {
  [K in Exclude<keyof D, "root"> & string as Capitalize<K>]: Component<
    ElementProps<TagOf<D[K]>, PartOwn<ApiOf<M>, K, D[K]>, PartStateOf<ApiOf<M>, K>>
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

  function useInput(own: AnyRecord, traitProps: AnyRecord) {
    const input: AnyRecord = {}
    for (const trait of traits) Object.assign(input, trait.useInput?.({ ...traitProps, ...own }))
    return useScope({ ...input, ...own })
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

  function provide(rooted: Rooted, props: AnyRecord, own: AnyRecord, local: AnyRecord) {
    let node: ReactNode = rootTag
      ? renderPart(rooted.api, "root", rootTag, own, local, undefined, patchesOf("root", rooted, own))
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

  function Root({ parts: partPatches, ...props }: AnyRecord) {
    const [own, rest] = split(props, source.props)
    const [traitProps, local] = split(rest, traitKeys)
    const rooted = useRooted(useInput(own, traitProps), traitProps, partPatches)
    return provide(rooted, traitProps, own, local)
  }
  Root.displayName = `${name}Root`

  function RootProvider({ value, parts: partPatches, ...props }: AnyRecord) {
    const [traitProps, local] = split(props, traitKeys)
    const rooted = useRooted(value, traitProps, partPatches)
    return provide(rooted, traitProps, {}, local)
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

  const parts: AnyRecord = { Root, RootProvider, PartProps, use, useContext: useRootedContext }
  for (const [part, def] of Object.entries(definitions)) {
    if (part === "root") continue
    const { tag, props: keys, resolve, children } = typeof def === "object" && "tag" in def ? def : { tag: def }
    const Part = (props: AnyRecord) => {
      const rooted = useRootedContext()
      if (!rooted) throw new Error(`${name}.${capitalize(part)} must be inside ${name}.Root`)
      const [own, local] = split(props, keys)
      const resolved = resolve ? resolve(own, rooted.api) : own
      const extra = children?.(rooted.api, resolved)
      return renderPart(rooted.api, part, tag, resolved, local, extra, patchesOf(part, rooted, resolved))
    }
    Part.displayName = name + capitalize(part)
    parts[capitalize(part)] = Part
  }
  return parts as Parts<M, D, T>
}
