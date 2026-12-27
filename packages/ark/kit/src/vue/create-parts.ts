import {
  computed,
  type ComputedRef,
  defineComponent,
  inject,
  type InjectionKey,
  type MaybeRefOrGetter,
  type Prop,
  provide,
  type SetupContext,
  toValue,
  type VNodeChild,
} from "vue"
import { type ApiOf, nameOf, type OwnOf, type Primitive } from "../core/define-primitive"
import { capitalize, pascal } from "../core/names"
import type { PartKeys, ScopedPart, ServiceOf } from "../core/part-types"
import type { AnyRecord, PartName, PartPropsOf, PartStateOf } from "../core/types"
import { warnReplacedGetters, warnSharedController, warnSharedTraitProps } from "../core/warnings"
import { createController, type PartsController, useController } from "./controller"
import type { AnyTrait, PartPatch, PartPatches, Scope, TraitProps } from "./define-trait"
import { createModel } from "./model"
import { declareProps, mergeInput, pick, useStableProps, view } from "./props"
import { useRenderedPart } from "./render-part"
import type { ElementProps, ModelProps, PartComponent, PartElement, PolymorphicSlots } from "./types"
import { scopesOf } from "./use-primitive"

interface BooleanConfig<P> {
  /** The part's own props that are booleans, so `<Part compact>` reads as `true`. Those Zag has too are known. */
  booleans?: readonly (keyof P)[]
}

export interface RootConfig<P> extends BooleanConfig<P> {
  tag: PartElement
  /** The prop behind a plain `v-model`. Defaults to the first of `checked`, `pressed` and `value`. */
  model?: keyof P
}

export interface PartConfig<Api, P> extends BooleanConfig<P> {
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
  /** Rendered before the part's own children. */
  children?: (api: Api, props: P) => VNodeChild
}

export type TagsConfig<M, D> = {
  [K in keyof D]: K extends "root"
    ? PartElement | RootConfig<OwnOf<M>>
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

type RootOf<M, D, Extra> = D extends { root: infer R }
  ? PartComponent<ElementProps<TagOf<R>, Extra>, PolymorphicSlots<PartStateOf<ApiOf<M>, "root">>>
  : PartComponent<Extra, { default?: () => any }>

type RootDef<D> = D extends { root: infer R } ? R : unknown

type WithController<M> = {
  /** The value of `createController`, to call the api from outside. */
  controller?: PartsController<ApiOf<M>> | undefined
}

type WithParts<D> = {
  /** Patches the parts inside by name: props, a ref or another getter. */
  parts?: PartPatches<keyof D & string> | undefined
}

export type Parts<M, D, T extends readonly AnyTrait[] = []> = {
  /** Starts the machine or controller and shares it with the parts inside. `parts` patches them, `root` too. */
  Root: RootOf<M, D, OwnOf<M> & ModelProps<OwnOf<M>, RootDef<D>> & TraitProps<T> & WithParts<D> & WithController<M>>
  /** `Root` for a scope from `useMachine`, when the component above needs the api, such as to link a submenu. */
  RootProvider: RootOf<M, D, { value: ScopeOf<M> } & TraitProps<T> & WithParts<D>>
  /**
   * Patches the parts below it, up to the next `Root` of these parts: props, a ref, another getter or an unmount.
   * Patches from traits come first, then the outer `PartProps`, then the inner one, then the user's props.
   */
  PartProps: PartComponent<{ parts: PartPatches<keyof D & string> }, { default?: () => any }>
  /** Starts the machine or controller with the traits' input and returns its `api`, a computed ref, and `service`. */
  useMachine: (props?: MaybeRefOrGetter<OwnOf<M> & ModelProps<OwnOf<M>, RootDef<D>>>) => ScopeOf<M>
  /** A handle to pass as `Root`'s `controller`, to call the api from outside, such as from a shortcut or a store. */
  createController: () => PartsController<ApiOf<M>, ServiceOf<M>>
  /** The scope of the nearest `Root`, the standalone api outside one, or `undefined`. */
  useContext: () => ScopeOf<M> | undefined
  /** Renders from the api of the nearest `Root`: `<Context v-slot="api">`. */
  Context: PartComponent<{}, { default?: (api: ApiOf<M>) => any }>
} & {
  [K in ScopedPart<D> as `${Capitalize<K>}Context`]: PartComponent<
    {},
    { default?: (state: PartStateOf<ApiOf<M>, K>) => any }
  >
} & {
  [K in ScopedPart<D> as `use${Capitalize<K>}Context`]: () => ComputedRef<PartStateOf<ApiOf<M>, K>>
} & {
  [K in Exclude<keyof D, "root"> & string as Capitalize<K>]: PartComponent<
    ElementProps<TagOf<D[K]>, PartOwn<M, K, D[K]>>,
    PolymorphicSlots<PartStateOf<ApiOf<M>, K>>
  >
}

type PatchLayer = () => PartPatches | undefined

interface Rooted extends Scope<AnyRecord, unknown> {
  parent: Scope<AnyRecord, unknown> | undefined
  states: unknown[]
  layers: PatchLayer[]
}

type AnyConfig = Partial<PartConfig<AnyRecord, AnyRecord>> & { tag: PartElement; model?: string }

const isConfig = (def: PartElement | AnyConfig): def is AnyConfig =>
  typeof def === "object" && Object.hasOwn(def, "tag")

/**
 * Every part of a primitive as a component. `source` is a Zag machine module, such as `@zag-js/checkbox`, or a
 * primitive from `definePrimitive`. `Root` starts the machine or controller and shares the api with the parts inside
 * it. Each entry in `tags` becomes a component named in Pascal case that renders `ark.<tag>`, or the component given
 * as `tag`, with `api.get<Part>Props(props)` merged into the user's props and `api.get<Part>State` as its render
 * state. Without a `root` tag, `Root` renders only its children.
 *
 * `Root` takes `v-model` for the machine's value, and `v-model:<prop>` for every prop with a `default` counterpart,
 * such as `v-model:open`.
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
  const ScopeKey: InjectionKey<Rooted> = Symbol(name)
  const traitKeys: string[] = traits.flatMap((trait) => trait.props ?? [])
  const traitProps = declareProps(
    traitKeys,
    traits.flatMap((trait) => trait.booleans ?? []),
  )
  const ownKeys = (source.props ?? []) as string[]
  warnSharedTraitProps(name, traits)
  const definitions = Object.fromEntries(
    Object.entries(tags as Record<string, PartElement | AnyConfig>).map(([part, def]) => [
      part,
      isConfig(def) ? def : { tag: def },
    ]),
  )
  const root = definitions.root
  const model = createModel(ownKeys, root?.model)
  const standaloneRooted: Rooted | undefined = standalone && {
    ...standalone,
    parent: undefined,
    states: [],
    layers: [],
  }

  const partScopes = new Map<string, InjectionKey<ComputedRef<AnyRecord>>>()
  for (const [part, def] of Object.entries(definitions)) if (def.scope) partScopes.set(part, Symbol(`${name}.${part}`))

  function usePartScope(from: string, user: string, fallback?: AnyRecord): ComputedRef<AnyRecord> {
    const key = partScopes.get(from)
    if (!key) throw new Error(`${name}.${user} takes its props from \`${from}\`, which has no \`scope\``)
    const scope = inject(key, undefined) ?? (fallback && computed(() => fallback))
    if (!scope) throw new Error(`${name}.${user} must be inside ${name}.${capitalize(from)}`)
    return scope
  }

  function useInput(given: () => AnyRecord, keys?: string[]) {
    const traitInput = view(given, [...traitKeys, ...ownKeys])
    const inputs = traits.flatMap((trait) => trait.useInput?.(traitInput) ?? [])
    const stable = useStableProps(given)
    return useScope(() => {
      const input: AnyRecord = {}
      for (const read of inputs) Object.assign(input, toValue(read))
      const props = stable.value
      return mergeInput(input, model.apply(pick(props, keys), props))
    })
  }

  function provideRooted(scope: Scope<AnyRecord, unknown>, props: AnyRecord): Rooted {
    const parent = inject(ScopeKey, undefined)
    const own = view(() => props, traitKeys)
    const states = traits.map((trait) => trait.useScope?.({ ...scope, parent, props: own }))
    const rooted: Rooted = { ...scope, parent, states, layers: [() => props.parts] }
    provide(ScopeKey, rooted)
    return rooted
  }

  const useRooted = () => inject(ScopeKey, undefined) ?? standaloneRooted

  function usePatches(part: string, rooted: Rooted, props: ComputedRef<AnyRecord>) {
    const fromTraits = traits.flatMap(
      (trait, index) => trait.part?.(part, { ...rooted, props, state: rooted.states[index] }) ?? [],
    )
    if (!fromTraits.length && !rooted.layers.length) return undefined
    return () => {
      const patches = fromTraits.map((patch) => toValue(patch)).filter(Boolean) as PartPatch[]
      for (const layer of rooted.layers) {
        const input = layer()?.[part]
        const patch = typeof input === "function" ? input(props.value) : input
        if (patch) patches.push(patch)
      }
      warnReplacedGetters(`${name}.${capitalize(part)}`, patches)
      return patches
    }
  }

  function useRenderedRoot(rooted: Rooted, props: ComputedRef<AnyRecord>, { attrs, slots }: SetupContext) {
    if (!root) return () => slots.default?.()
    const patches = usePatches("root", rooted, props)
    return useRenderedPart({ api: rooted.api, part: "root", tag: root.tag, props, attrs, slots, patches })
  }

  const parts: AnyRecord = {
    useMachine: (props: MaybeRefOrGetter<AnyRecord> = {}) => useInput(() => toValue(props), source.props && ownKeys),
    createController,
    useContext: useRooted,
  }

  function addComponent(
    key: string,
    props: Record<string, Prop<any>>,
    setup: (props: AnyRecord, context: SetupContext) => () => VNodeChild,
  ) {
    parts[key] = defineComponent({ name: name + key, inheritAttrs: false, props, setup: setup as never })
  }

  addComponent(
    "Root",
    {
      ...declareProps(ownKeys, root?.booleans as string[]),
      ...declareProps([...model.keys, "parts", "controller"]),
      ...traitProps,
    },
    (props, context) => {
      const rooted = provideRooted(
        useInput(() => props, ownKeys),
        props,
      )
      useController(
        () => props.controller,
        rooted,
        () => warnSharedController(name),
      )
      return useRenderedRoot(
        rooted,
        computed(() => pick(props, ownKeys)),
        context,
      )
    },
  )

  addComponent("RootProvider", { ...declareProps(["value", "parts"]), ...traitProps }, (props, context) => {
    const scope: Scope<AnyRecord> = {
      api: computed(() => props.value.api.value),
      get service() {
        return props.value.service
      },
    }
    return useRenderedRoot(
      provideRooted(scope, props),
      computed(() => ({})),
      context,
    )
  })

  addComponent("PartProps", declareProps(["parts"]), (props, { slots }) => {
    const rooted = useRooted()
    if (!rooted) throw new Error(`${name}.PartProps must be inside ${name}.Root`)
    provide(ScopeKey, { ...rooted, layers: [...rooted.layers, () => props.parts] })
    return () => slots.default?.()
  })

  addComponent("Context", {}, (_, { slots }) => {
    const rooted = useRooted()
    if (!rooted) throw new Error(`${name}.Context must be inside ${name}.Root`)
    return () => slots.default?.(rooted.api.value)
  })

  for (const [part, config] of Object.entries(definitions)) {
    if (part === "root") continue
    const key = capitalize(part)
    const listed = (source as AnyRecord)[`${part}Props`]
    const { tag, from, fallback, resolve, children } = config
    const keys = (config.props ?? (Array.isArray(listed) ? listed : [])) as string[]
    const PartKey = partScopes.get(part)
    addComponent(key, declareProps(keys, config.booleans as string[]), (props, { attrs, slots }) => {
      const rooted = useRooted()
      if (!rooted) throw new Error(`${name}.${key} must be inside ${name}.Root`)
      const around = from && usePartScope(from, key, fallback)
      const own = computed(() => {
        const given = { ...(around ? around.value : undefined), ...pick(props, keys) }
        return resolve ? resolve(given, rooted.api.value) : given
      })
      if (PartKey) provide(PartKey, own)
      return useRenderedPart({
        api: rooted.api,
        part,
        tag,
        props: own,
        attrs,
        slots,
        extra: children && (() => children(rooted.api.value, own.value)),
        patches: usePatches(part, rooted, own),
      })
    })
    if (PartKey) {
      const usePartContext = (): ComputedRef<AnyRecord> => {
        const rooted = useRooted()
        const scope = usePartScope(part, `${key}Context`)
        return computed(() => rooted?.api.value[`get${key}State`]?.(scope.value) ?? {})
      }
      addComponent(`${key}Context`, {}, (_, { slots }) => {
        const state = usePartContext()
        return () => slots.default?.(state.value)
      })
      parts[`use${key}Context`] = usePartContext
    }
  }
  return parts as Parts<M, D, T>
}
