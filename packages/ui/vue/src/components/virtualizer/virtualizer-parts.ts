import {
  ark,
  type HTMLArkProps,
  type PartComponent,
  type PolymorphicSlots,
  useLocaleContext,
} from "@isbatak/ark-kit/vue"
import {
  GridVirtualizer as GridStore,
  type GridVirtualizerOptions,
  ListVirtualizer as ListStore,
  type ListVirtualizerOptions,
  type VirtualColumn,
  type VirtualItem,
  type VirtualRow,
  WindowVirtualizer as WindowStore,
  type WindowVirtualizerOptions,
} from "@zag-js/virtualizer"
import { normalizeProps, useSyncExternalStore } from "@zag-js/vue"
import {
  type Component,
  type ComponentPublicInstance,
  computed,
  type ComputedRef,
  defineComponent,
  h,
  inject,
  type InjectionKey,
  type MaybeRefOrGetter,
  mergeProps,
  nextTick,
  onUnmounted,
  provide,
  toValue,
  useId,
  watch,
} from "vue"

import { elementOf } from "../../utils/element-of"

type Store = GridStore | ListStore | WindowStore

type Attach = (target: Element | ComponentPublicInstance | null) => void

type View<S extends Store> = S & { ref: Attach }

function useStore<S extends Store, O extends object>(
  options: MaybeRefOrGetter<O>,
  create: (options: O) => S,
  update: (store: S, options: O) => void,
): View<S> {
  const id = useId()
  const locale = useLocaleContext()
  const read = () => ({ id, dir: locale.value.dir, normalizeProps, ...toValue(options) })
  const store = create(read())
  const version = useSyncExternalStore(store.subscribe, store.getSnapshot)
  watch(read, (next) => update(store, next))
  onUnmounted(() => store.destroy())

  let scrollElement: HTMLElement | null = null
  const ref: Attach = (target) => {
    const element = elementOf(target)
    if (element === scrollElement) return
    scrollElement = element
    if (!element) return
    if (element.isConnected) return void store.init(element)
    void nextTick(() => {
      if (scrollElement === element && element.isConnected) store.init(element)
    })
  }

  return new Proxy(store, {
    get(target, key) {
      if (key === "ref") return ref
      void version.value
      const value = Reflect.get(target, key, target)
      return typeof value === "function" ? value.bind(target) : value
    },
  }) as View<S>
}

export const useListVirtualizer = (options: MaybeRefOrGetter<ListVirtualizerOptions>) =>
  useStore(
    options,
    (options) => new ListStore(options),
    (store, options) => store.updateOptions(options),
  )

export const useGridVirtualizer = (options: MaybeRefOrGetter<GridVirtualizerOptions>) =>
  useStore(
    options,
    (options) => new GridStore(options),
    (store, options) => store.updateOptions(options),
  )

export const useWindowVirtualizer = (options: MaybeRefOrGetter<WindowVirtualizerOptions>) =>
  useStore(
    options,
    (options) => new WindowStore(options),
    (store, options) => store.updateOptions(options),
  )

export type UseListVirtualizerReturn = View<ListStore>
export type UseGridVirtualizerReturn = View<GridStore>
export type UseWindowVirtualizerReturn = View<WindowStore>

type Attrs = Record<string, unknown>

type Part<Own = unknown> = PartComponent<HTMLArkProps<"div"> & Own, PolymorphicSlots>

type ContextPart<V> = PartComponent<unknown, { default?: (virtualizer: V) => any }>

/** `usePart` runs in `setup` and returns the props of the element. */
function definePart<Own>(name: string, keys: (keyof Own & string)[], usePart: (props: Own) => () => Attrs) {
  return defineComponent({
    name,
    inheritAttrs: false,
    props: keys,
    setup(props, { attrs, slots }) {
      const read = usePart(props as Own)
      return () => h(ark.div as Component, mergeProps(read(), attrs), slots)
    },
  }) as unknown as Part<Own>
}

function createContext<V>(name: string) {
  const key: InjectionKey<ComputedRef<V>> = Symbol(name)
  const use = () => {
    const value = inject(key, undefined)
    if (!value) throw new Error(`${name} parts must be inside ${name}`)
    return value
  }
  return [key, use] as const
}

function defineRoot<S extends Store>(name: string, key: InjectionKey<ComputedRef<View<S>>>) {
  return definePart<{ value: View<S> }>(name, ["value"], (props) => {
    provide(
      key,
      computed(() => props.value),
    )
    return () => ({ ...props.value.getRootProps(), ref: props.value.ref })
  })
}

function defineContext<V>(name: string, use: () => ComputedRef<V>) {
  return defineComponent({
    name,
    setup(_, { slots }) {
      const virtualizer = use()
      return () => slots.default?.(virtualizer.value)
    },
  }) as unknown as ContextPart<V>
}

const [ListKey, useListVirtualizerContext] = createContext<UseListVirtualizerReturn>("ListVirtualizer.Root")
const [GridKey, useGridVirtualizerContext] = createContext<UseGridVirtualizerReturn>("GridVirtualizer.Root")
const [GridRowKey, useGridVirtualizerRowContext] = createContext<VirtualRow>("GridVirtualizer.Row")
const [WindowKey, useWindowVirtualizerContext] = createContext<UseWindowVirtualizerReturn>("WindowVirtualizer.Root")

export {
  useGridVirtualizerContext,
  useGridVirtualizerRowContext,
  useListVirtualizerContext,
  useWindowVirtualizerContext,
}

export const ListVirtualizer = {
  Root: defineRoot("ListVirtualizerRoot", ListKey),
  Content: definePart("ListVirtualizerContent", [], () => {
    const virtualizer = useListVirtualizerContext()
    return () => virtualizer.value.getContentProps()
  }),
  Item: definePart<{ item: VirtualItem }>("ListVirtualizerItem", ["item"], (props) => {
    const virtualizer = useListVirtualizerContext()
    return () => virtualizer.value.getItemProps(props.item)
  }),
  Context: defineContext("ListVirtualizerContext", useListVirtualizerContext),
}

export const GridVirtualizer = {
  Root: defineRoot("GridVirtualizerRoot", GridKey),
  Content: definePart("GridVirtualizerContent", [], () => {
    const virtualizer = useGridVirtualizerContext()
    return () => virtualizer.value.getContentProps()
  }),
  Row: definePart<{ row: VirtualRow }>("GridVirtualizerRow", ["row"], (props) => {
    const virtualizer = useGridVirtualizerContext()
    provide(
      GridRowKey,
      computed(() => props.row),
    )
    return () => virtualizer.value.getRowProps(props.row)
  }),
  Cell: definePart<{ column: VirtualColumn }>("GridVirtualizerCell", ["column"], (props) => {
    const virtualizer = useGridVirtualizerContext()
    const row = useGridVirtualizerRowContext()
    return () => virtualizer.value.getCellProps(row.value, props.column)
  }),
  Context: defineContext("GridVirtualizerContext", useGridVirtualizerContext),
}

export const WindowVirtualizer = {
  Root: defineRoot("WindowVirtualizerRoot", WindowKey),
  Content: definePart("WindowVirtualizerContent", [], () => {
    const virtualizer = useWindowVirtualizerContext()
    return () => virtualizer.value.getContentProps()
  }),
  Item: definePart<{ item: VirtualItem }>("WindowVirtualizerItem", ["item"], (props) => {
    const virtualizer = useWindowVirtualizerContext()
    return () => virtualizer.value.getItemProps(props.item)
  }),
  Context: defineContext("WindowVirtualizerContext", useWindowVirtualizerContext),
}
