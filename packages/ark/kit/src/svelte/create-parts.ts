import { getContext, setContext, type Snippet } from "svelte"
import { type ApiOf, nameOf, type OwnOf, type Primitive } from "../core/define-primitive.js"
import { capitalize, pascal } from "../core/names.js"
import type { PartKeys, ScopedPart, ServiceOf } from "../core/part-types.js"
import type { AnyRecord, PartName, PartPropsOf, PartStateOf } from "../core/types.js"
import { warnReplacedGetters, warnSharedController, warnSharedTraitProps } from "../core/warnings.js"
import { createController, type PartsController, useController } from "./controller.svelte.js"
import type { AnyTrait, PartContext, PartPatch, PartPatches, Scope, TraitContext, TraitProps } from "./define-trait.js"
import { component, rooted, type Setup, usePartView, type View } from "./view.svelte.js"
import { access, createBindings, mergeInput, pick, view } from "./props.js"
import type { ElementProps, MaybeGetter, ModelKeys, PartComponent, PartElement } from "./types.js"
import { scopesOf } from "./use-primitive.svelte.js"

export interface RootConfig {
  tag: PartElement
}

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
  /** Text rendered before the part's own children. */
  text?: (api: Api, props: P) => string | number | null | undefined
}

export type TagsConfig<M, D> = {
  [K in keyof D]: K extends "root"
    ? PartElement | RootConfig
    : K extends PartName<ApiOf<M>> & string
      ? PartElement | PartConfig<ApiOf<M>, PartPropsOf<ApiOf<M>, K>>
      : never
}

type TagOf<Def> = Def extends { tag: infer T extends PartElement } ? T : Def extends PartElement ? Def : never

type PartOwn<M, K extends string, Def> = Pick<
  PartPropsOf<ApiOf<M>, K>,
  PartKeys<M, K, Def> & keyof PartPropsOf<ApiOf<M>, K>
>

/** What `Parts.useMachine` returns and `Parts.RootProvider` takes. */
export type ScopeOf<M> = Scope<ApiOf<M>, ServiceOf<M>>

type ChildrenProp<Args extends unknown[] = []> = { children?: Snippet<Args> | undefined }

type RootOf<M, D, Extra extends AnyRecord, Bind extends string = never> = D extends { root: infer R }
  ? PartComponent<ElementProps<TagOf<R>, Extra, PartStateOf<ApiOf<M>, "root">>, Bind | "ref">
  : PartComponent<Extra & ChildrenProp, [Bind] extends [never] ? "" : Bind>

type WithController<M> = {
  /** The value of `createController`, to call the api from outside. */
  controller?: PartsController<ApiOf<M>> | undefined
}

type WithParts<D> = {
  /** Patches the parts inside by name: props, a ref or another getter. */
  parts?: PartPatches<keyof D & string> | undefined
}

/** A machine or controller needs an id, and only a component can make one, with `$props.id()`. */
type WithId<M, P> = M extends { machine: unknown } | { create: unknown } ? P & { id: string } : P

export type Parts<M, D, T extends readonly AnyTrait[] = []> = {
  /** Starts the machine or controller and shares it with the parts inside. `parts` patches them, `root` too. */
  Root: RootOf<M, D, OwnOf<M> & TraitProps<T> & WithParts<D> & WithController<M>, ModelKeys<OwnOf<M>>>
  /** `Root` for a scope from `useMachine`, when the component above needs the api, such as to link a submenu. */
  RootProvider: RootOf<M, D, { value: ScopeOf<M> } & TraitProps<T> & WithParts<D>>
  /**
   * Patches the parts below it, up to the next `Root` of these parts: props, a ref, another getter or an unmount.
   * Patches from traits come first, then the outer `PartProps`, then the inner one, then the user's props.
   */
  PartProps: PartComponent<{ parts: PartPatches<keyof D & string> } & ChildrenProp>
  /**
   * Starts the machine or controller with the traits' input and returns its `api` and `service`. Pass a function when
   * the props change, and read `api` from what it returns each time, since a destructured one stops updating.
   */
  useMachine: (props: MaybeGetter<WithId<M, OwnOf<M>>>) => ScopeOf<M>
  /** A handle to pass as `Root`'s `controller`, to call the api from outside, such as from a shortcut or a store. */
  createController: () => PartsController<ApiOf<M>, ServiceOf<M>>
  /** The scope of the nearest `Root`, the standalone api outside one, or `undefined`. */
  useContext: () => ScopeOf<M> | undefined
  /** Renders from the api of the nearest `Root`: `<Context>{#snippet children(api)}…{/snippet}</Context>`. */
  Context: PartComponent<ChildrenProp<[ApiOf<M>]>>
} & {
  [K in ScopedPart<D> as `${Capitalize<K>}Context`]: PartComponent<ChildrenProp<[PartStateOf<ApiOf<M>, K>]>>
} & {
  /** Read `current` where you use it, so it follows the part. */
  [K in ScopedPart<D> as `use${Capitalize<K>}Context`]: () => { readonly current: PartStateOf<ApiOf<M>, K> }
} & {
  [K in Exclude<keyof D, "root"> & string as Capitalize<K>]: PartComponent<
    ElementProps<TagOf<D[K]>, PartOwn<M, K, D[K]>, PartStateOf<ApiOf<M>, K>>,
    "ref"
  >
}

type PatchLayer = () => PartPatches | undefined

interface Rooted extends Scope<AnyRecord, unknown> {
  readonly parent: Scope<AnyRecord, unknown> | undefined
  readonly states: unknown[]
  readonly layers: PatchLayer[]
}

type AnyConfig = Partial<PartConfig<AnyRecord, AnyRecord>> & { tag: PartElement }

const isConfig = (def: PartElement | AnyConfig): def is AnyConfig =>
  typeof def === "object" && Object.hasOwn(def, "tag")

/** The context of a trait. The api is a getter, which spreading the scope would read once. */
const contextOf = <Extra extends object>(scope: Scope<AnyRecord, unknown>, extra: Extra) =>
  Object.defineProperties(
    {
      get api() {
        return scope.api
      },
      get service() {
        return scope.service
      },
    },
    Object.getOwnPropertyDescriptors(extra),
  ) as Scope<AnyRecord, any> & Extra

/**
 * Every part of a primitive as a component. `source` is a Zag machine module, such as `@zag-js/checkbox`, or a
 * primitive from `definePrimitive`. `Root` starts the machine or controller and shares the api with the parts inside
 * it. Each entry in `tags` becomes a component named in Pascal case that renders the tag, or the component given as
 * `tag`, with `api.get<Part>Props(props)` merged into the user's props and `api.get<Part>State` as the state of its
 * `render` snippet. Without a `root` tag, `Root` renders only its children.
 *
 * `Root` takes `bind:` for every prop with a `default` counterpart, such as `bind:value` and `bind:open`. Every part
 * with an element takes `bind:ref`.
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
  const D extends TagsConfig<M, D>,
  const T extends readonly AnyTrait[] = [],
>(source: M, tags: D & TagsConfig<M, D>, traits: T = [] as unknown as T): Parts<M, D, T> {
  const name = pascal(nameOf(source))
  const { useScope, standalone } = scopesOf(source)
  const ScopeKey = Symbol(name)
  const traitKeys: string[] = traits.flatMap((trait) => trait.props ?? [])
  const ownKeys = (source.props ?? []) as string[]
  const bind = createBindings(ownKeys)
  warnSharedTraitProps(name, traits)
  const definitions = Object.fromEntries(
    Object.entries(tags as Record<string, PartElement | AnyConfig>).map(([part, def]) => [
      part,
      isConfig(def) ? def : { tag: def },
    ]),
  )
  const root = definitions.root
  const standaloneRooted: Rooted | undefined =
    standalone && contextOf(standalone, { parent: undefined, states: [], layers: [] })

  const partScopes = new Map<string, symbol>()
  for (const [part, def] of Object.entries(definitions)) if (def.scope) partScopes.set(part, Symbol(`${name}.${part}`))

  function usePartScope(from: string, user: string, fallback?: AnyRecord): () => AnyRecord {
    const key = partScopes.get(from)
    if (!key) throw new Error(`${name}.${user} takes its props from \`${from}\`, which has no \`scope\``)
    const scope = getContext<(() => AnyRecord) | undefined>(key) ?? (fallback && (() => fallback))
    if (!scope) throw new Error(`${name}.${user} must be inside ${name}.${capitalize(from)}`)
    return scope
  }

  function useInput(given: () => AnyRecord, keys?: string[], uid?: string) {
    const traitInput = view(given, [...traitKeys, ...ownKeys])
    const inputs = traits.flatMap((trait) => trait.useInput?.(traitInput) ?? [])
    return useScope(() => {
      const input: AnyRecord = uid ? { id: uid } : {}
      for (const read of inputs) Object.assign(input, access(read))
      const props = given()
      return mergeInput(input, bind(pick(props, keys), props))
    })
  }

  function provideRooted(scope: Scope<AnyRecord, unknown>, props: AnyRecord): Rooted {
    const parent = getContext<Rooted | undefined>(ScopeKey)
    const own = view(() => props, traitKeys)
    const context: TraitContext<AnyRecord> = contextOf(scope, { parent, props: own })
    const states = traits.map((trait) => trait.useScope?.(context))
    const result: Rooted = contextOf(scope, { parent, states, layers: [() => props.parts] })
    setContext(ScopeKey, result)
    return result
  }

  const useRooted = () => getContext<Rooted | undefined>(ScopeKey) ?? standaloneRooted

  function usePatches(part: string, scope: Rooted, own: () => AnyRecord) {
    const fromTraits = traits.flatMap((trait, index) => {
      const context: PartContext = contextOf(scope, {
        parent: scope.parent,
        state: scope.states[index],
        get props() {
          return own()
        },
      })
      return trait.part?.(part, context) ?? []
    })
    if (!fromTraits.length && !scope.layers.length) return undefined
    return () => {
      const patches = fromTraits.map((patch) => access(patch)).filter(Boolean) as PartPatch[]
      for (const layer of scope.layers) {
        const input = layer()?.[part]
        const patch = typeof input === "function" ? input(own()) : input
        if (patch) patches.push(patch)
      }
      warnReplacedGetters(`${name}.${capitalize(part)}`, patches)
      return patches
    }
  }

  function useRootView(scope: Rooted, own: () => AnyRecord, props: AnyRecord, taken: string[]): View {
    if (!root) return childrenView(props)
    return usePartView({
      scope,
      part: "root",
      tag: root.tag,
      own,
      props,
      taken: [...taken, ...traitKeys, "parts"],
      patches: usePatches("root", scope, own),
    })
  }

  const childrenView = (props: AnyRecord, args?: () => unknown): View => ({
    get children() {
      return props.children
    },
    get args() {
      return args?.()
    },
  })

  const parts: AnyRecord = {
    useMachine: (props: MaybeGetter<AnyRecord> = {}) => useInput(() => access(props), source.props && ownKeys),
    createController,
    useContext: useRooted,
  }

  const addComponent = (key: string, setup: Setup, wrap = component) => {
    parts[key] = Object.defineProperty(wrap(setup), "name", { value: name + key })
  }

  addComponent(
    "Root",
    (props, uid) => {
      const scope = provideRooted(
        useInput(() => props, ownKeys, uid),
        props,
      )
      useController(
        () => props.controller,
        scope,
        () => warnSharedController(name),
      )
      return useRootView(scope, () => pick(props, ownKeys), props, [...ownKeys, "controller"])
    },
    rooted,
  )

  addComponent("RootProvider", (props) => {
    const scope: Scope<AnyRecord> = {
      get api() {
        return props.value.api
      },
      get service() {
        return props.value.service
      },
    }
    return useRootView(provideRooted(scope, props), () => ({}), props, ["value"])
  })

  addComponent("PartProps", (props) => {
    const scope = useRooted()
    if (!scope) throw new Error(`${name}.PartProps must be inside ${name}.Root`)
    const { parent, states, layers } = scope
    setContext(ScopeKey, contextOf(scope, { parent, states, layers: [...layers, () => props.parts] }))
    return childrenView(props)
  })

  addComponent("Context", (props) => {
    const scope = useRooted()
    if (!scope) throw new Error(`${name}.Context must be inside ${name}.Root`)
    return childrenView(props, () => scope.api)
  })

  for (const [part, config] of Object.entries(definitions)) {
    if (part === "root") continue
    const key = capitalize(part)
    const listed = (source as AnyRecord)[`${part}Props`]
    const { tag, from, fallback, resolve, text } = config
    const keys = (config.props ?? (Array.isArray(listed) ? listed : [])) as string[]
    const PartKey = partScopes.get(part)
    addComponent(key, (props) => {
      const scope = useRooted()
      if (!scope) throw new Error(`${name}.${key} must be inside ${name}.Root`)
      const around = from && usePartScope(from, key, fallback)
      const own = () => {
        const given = { ...(around ? around() : undefined), ...pick(props, keys) }
        return resolve ? resolve(given, scope.api) : given
      }
      if (PartKey) setContext(PartKey, own)
      return usePartView({
        scope,
        part,
        tag,
        own,
        props,
        taken: keys,
        text: text && (() => text(scope.api, own())),
        patches: usePatches(part, scope, own),
      })
    })
    if (PartKey) {
      const usePartContext = () => {
        const scope = useRooted()
        const own = usePartScope(part, `${key}Context`)
        return {
          get current(): AnyRecord {
            return scope?.api[`get${key}State`]?.(own()) ?? {}
          },
        }
      }
      addComponent(`${key}Context`, (props) => {
        const state = usePartContext()
        return childrenView(props, () => state.current)
      })
      parts[`use${key}Context`] = usePartContext
    }
  }
  return parts as Parts<M, D, T>
}
