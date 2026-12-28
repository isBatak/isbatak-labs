import type { JSX } from "@solidjs/web"
import { mergeProps } from "@zag-js/core"
import { type Accessor, type Context, createComponent, createContext, createMemo, omit, useContext } from "solid-js"
import { type ApiOf, nameOf, type OwnOf, type Primitive } from "../core/define-primitive"
import { capitalize, pascal } from "../core/names"
import type { PartKeys, ScopedPart, ServiceOf } from "../core/part-types"
import type { AnyRecord, PartName, PartPropsOf, PartStateOf } from "../core/types"
import { warnReplacedGetters, warnSharedController, warnSharedTraitProps } from "../core/warnings"
import { createController, type PartsController, useController } from "./controller"
import type { AnyTrait, PartPatch, PartPatches, Scope, TraitProps } from "./define-trait"
import { access, type MaybeAccessor, pick, view } from "./props"
import { renderPart } from "./render-part"
import type { ElementProps, PartElement } from "./types"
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
  children?: (api: Accessor<Api>, props: Accessor<P>) => JSX.Element
}

export type TagsConfig<Api, D> = {
  [K in keyof D]: K extends "root"
    ? PartElement | { tag: PartElement }
    : K extends PartName<Api> & string
      ? PartElement | PartConfig<Api, PartPropsOf<Api, K>>
      : never
}

type TagOf<Def> = Def extends { tag: infer T extends PartElement } ? T : Def extends PartElement ? Def : never

type PartOwn<M, K extends string, Def> = Pick<
  PartPropsOf<ApiOf<M>, K>,
  PartKeys<M, K, Def> & keyof PartPropsOf<ApiOf<M>, K>
>

type Component<P> = (props: P) => JSX.Element

/** What `Parts.useMachine` returns and `Parts.RootProvider` takes. */
export type ScopeOf<M> = Scope<ApiOf<M>, ServiceOf<M>>

type RootOf<M, D, Extra> = D extends { root: infer R }
  ? Component<ElementProps<TagOf<R>, Extra, PartStateOf<ApiOf<M>, "root">>>
  : Component<Extra & { children?: JSX.Element }>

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
  /** `Root` for a scope from `useMachine`, when the component above needs the api, such as to link a submenu. */
  RootProvider: RootOf<M, D, { value: ScopeOf<M> } & TraitProps<T> & WithParts<D>>
  /**
   * Patches the parts below it, up to the next `Root` of these parts: props, a ref, another getter, an unmount or a
   * wrapper. Patches from traits come first, then the outer `PartProps`, then the inner one, then the user's props.
   */
  PartProps: Component<{ parts: PartPatches<keyof D & string>; children?: JSX.Element }>
  /**
   * Starts the machine or controller with the traits' input and returns its `api`, an accessor, and `service`. Takes
   * the props or an accessor of them.
   */
  useMachine: (props?: MaybeAccessor<OwnOf<M>>) => ScopeOf<M>
  /** A handle to pass as `Root`'s `controller`, to call the api from outside, such as from a shortcut or a store. */
  createController: () => PartsController<ApiOf<M>, ServiceOf<M>>
  /** The scope of the nearest `Root`, the standalone api outside one, or `undefined`. */
  useContext: () => ScopeOf<M> | undefined
  /** Renders from the api of the nearest `Root`, an accessor. */
  Context: Component<{ children: (api: Accessor<ApiOf<M>>) => JSX.Element }>
} & {
  [K in ScopedPart<D> as `${Capitalize<K>}Context`]: Component<{
    children: (state: Accessor<PartStateOf<ApiOf<M>, K>>) => JSX.Element
  }>
} & {
  [K in ScopedPart<D> as `use${Capitalize<K>}Context`]: () => Accessor<PartStateOf<ApiOf<M>, K>>
} & {
  [K in Exclude<keyof D, "root"> & string as Capitalize<K>]: Component<
    ElementProps<TagOf<D[K]>, PartOwn<M, K, D[K]>, PartStateOf<ApiOf<M>, K>>
  >
}

type PatchLayer = () => PartPatches | undefined

interface Rooted extends Scope<AnyRecord, unknown> {
  parent: Scope<AnyRecord, unknown> | undefined
  states: unknown[]
  layers: PatchLayer[]
}

const rootKeys = ["parts", "controller"]
const providerKeys = ["parts", "value"]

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
 * `traits` compose more behaviour into `Root` and the parts, such as `presence`, `field` or `locale`; see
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
  const traitKeys: string[] = traits.flatMap((trait) => trait.props ?? [])
  const ownKeys = (source.props ?? []) as string[]
  warnSharedTraitProps(name, traits)
  const definitions = tags as Record<string, PartElement | PartConfig<AnyRecord, AnyRecord>>
  const rootDef = definitions.root
  const rootTag = typeof rootDef === "object" ? rootDef.tag : rootDef
  const standaloneRooted: Rooted | undefined = standalone && {
    ...standalone,
    parent: undefined,
    states: [],
    layers: [],
  }

  const partScopes = new Map<string, Context<Accessor<AnyRecord> | null>>()
  for (const [part, def] of Object.entries(definitions)) {
    if (typeof def === "object" && def.scope) partScopes.set(part, createContext<Accessor<AnyRecord> | null>(null))
  }

  function usePartScope(from: string, user: string, fallback?: AnyRecord): Accessor<AnyRecord> {
    const context = partScopes.get(from)
    if (!context) throw new Error(`${name}.${user} takes its props from \`${from}\`, which has no \`scope\``)
    const scope = useContext(context) ?? (fallback && (() => fallback))
    if (!scope) throw new Error(`${name}.${user} must be inside ${name}.${capitalize(from)}`)
    return scope
  }

  const pickOwn = (props: AnyRecord) => pick(props, ownKeys)

  function useInput(props: Accessor<AnyRecord>, own: (props: AnyRecord) => AnyRecord = pickOwn) {
    const given = view(props, [...traitKeys, ...ownKeys])
    const inputs = traits.flatMap((trait) => trait.useInput?.(given) ?? [])
    return useScope(() => {
      const input: AnyRecord = {}
      for (const read of inputs) Object.assign(input, read())
      return mergeProps(input, own(props()))
    })
  }

  function useRooted(scope: Scope<AnyRecord, unknown>, props: AnyRecord, layer: PatchLayer): Rooted {
    const parent = useContext(ScopeContext) ?? undefined
    const states = traits.map((trait) => trait.useScope?.({ ...scope, parent, props }))
    // Patches stop at a Root: a nested Root of the same parts, such as a submenu, starts with its own.
    return { ...scope, parent, states, layers: [layer] }
  }

  function usePatches(part: string, rooted: Rooted, props: Accessor<AnyRecord>) {
    const fromTraits = traits.flatMap(
      (trait, index) => trait.part?.(part, { ...rooted, props, state: rooted.states[index] }) ?? [],
    )
    if (!fromTraits.length && !rooted.layers.length) return undefined
    return createMemo(() => {
      const patches: PartPatch[] = [...fromTraits]
      for (const layer of rooted.layers) {
        const input = layer()?.[part]
        const patch = typeof input === "function" ? input(props()) : input
        if (patch) patches.push(patch)
      }
      warnReplacedGetters(`${name}.${capitalize(part)}`, patches)
      return patches
    })
  }

  function provideRoot(rooted: Rooted, props: AnyRecord, own: Accessor<AnyRecord>, local: AnyRecord) {
    const patches = rootTag && usePatches("root", rooted, own)
    let node = () =>
      rootTag ? renderPart({ api: rooted.api, part: "root", tag: rootTag, props: own, local, patches }) : local.children
    traits.forEach((_, offset) => {
      const index = traits.length - 1 - offset
      const trait = traits[index]!
      const inner = node
      if (trait.provide) node = () => trait.provide!(inner, { ...rooted, props, state: rooted.states[index] })
    })
    return createComponent(ScopeContext, {
      value: rooted,
      get children() {
        return node()
      },
    }) as JSX.Element
  }

  function usePartsMachine(props: MaybeAccessor<AnyRecord> = {}) {
    // A machine that lists no props gets everything `useMachine` is given.
    return useInput(() => access(props), source.props ? pickOwn : (all) => ({ ...all }))
  }

  function Root(props: AnyRecord) {
    const traitProps = view(() => props, traitKeys)
    const local = omit(props, ...rootKeys, ...traitKeys, ...ownKeys)
    const rooted = useRooted(
      useInput(() => props),
      traitProps,
      () => props.parts,
    )
    useController(
      () => props.controller,
      rooted,
      () => warnSharedController(name),
    )
    return provideRoot(rooted, traitProps, () => pickOwn(props), local)
  }

  function RootProvider(props: AnyRecord) {
    const traitProps = view(() => props, traitKeys)
    const local = omit(props, ...providerKeys, ...traitKeys)
    const scope: Scope<AnyRecord> = {
      api: () => props.value.api(),
      get service() {
        return props.value.service
      },
    }
    return provideRoot(
      useRooted(scope, traitProps, () => props.parts),
      traitProps,
      () => ({}),
      local,
    )
  }

  function useRootedContext() {
    return useContext(ScopeContext) ?? standaloneRooted
  }

  function PartProps(props: { parts: PartPatches; children?: JSX.Element }) {
    const rooted = useRootedContext()
    if (!rooted) throw new Error(`${name}.PartProps must be inside ${name}.Root`)
    return createComponent(ScopeContext, {
      value: { ...rooted, layers: [...rooted.layers, () => props.parts] },
      get children() {
        return props.children
      },
    }) as JSX.Element
  }

  function RootContext(props: { children: (api: Accessor<AnyRecord>) => JSX.Element }) {
    const rooted = useRootedContext()
    if (!rooted) throw new Error(`${name}.Context must be inside ${name}.Root`)
    return props.children(rooted.api)
  }

  const parts: AnyRecord = {
    PartProps,
    useMachine: usePartsMachine,
    createController,
    useContext: useRootedContext,
  }
  const addComponent = (key: string, component: (props: any) => JSX.Element) => {
    parts[key] = Object.defineProperty(component, "name", { value: name + key })
  }
  addComponent("Root", Root)
  addComponent("RootProvider", RootProvider)
  addComponent("PartProps", PartProps)
  addComponent("Context", RootContext)

  for (const [part, def] of Object.entries(definitions)) {
    if (part === "root") continue
    const key = capitalize(part)
    const config: PartConfig<AnyRecord, AnyRecord> = typeof def === "object" ? def : { tag: def }
    const listed = (source as AnyRecord)[`${part}Props`]
    const { tag, from, fallback, resolve, children } = config
    const keys = (config.props ?? (Array.isArray(listed) ? listed : [])) as string[]
    const PartScope = partScopes.get(part)
    addComponent(key, (props: AnyRecord) => {
      const rooted = useRootedContext()
      if (!rooted) throw new Error(`${name}.${key} must be inside ${name}.Root`)
      const around = from && usePartScope(from, key, fallback)
      const own = createMemo(() => {
        const given = { ...(around ? around() : undefined), ...pick(props, keys) }
        return resolve ? resolve(given, rooted.api()) : given
      })
      const patches = usePatches(part, rooted, own)
      const render = () =>
        renderPart({
          api: rooted.api,
          part,
          tag,
          props: own,
          local: omit(props, ...keys),
          extra: children && (() => children(rooted.api, own)),
          patches,
        })
      if (!PartScope) return render()
      return createComponent(PartScope, {
        value: own,
        get children() {
          return render()
        },
      }) as JSX.Element
    })
    if (PartScope) {
      const usePartContext = (): Accessor<AnyRecord> => {
        const rooted = useRootedContext()
        const scope = usePartScope(part, `${key}Context`)
        return createMemo(() => rooted?.api()[`get${key}State`]?.(scope()) ?? {})
      }
      addComponent(`${key}Context`, (props: { children: (state: Accessor<AnyRecord>) => JSX.Element }) =>
        props.children(usePartContext()),
      )
      parts[`use${key}Context`] = usePartContext
    }
  }
  return parts as Parts<M, D, T>
}
