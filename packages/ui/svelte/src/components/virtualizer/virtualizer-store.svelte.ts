import { type MaybeGetter, useLocaleContext } from "@isbatak/ark-kit/svelte"
import { normalizeProps, useSyncExternalStore } from "@zag-js/svelte"
import {
  GridVirtualizer,
  type GridVirtualizerOptions,
  ListVirtualizer,
  type ListVirtualizerOptions,
  type VirtualRow,
  WindowVirtualizer,
  type WindowVirtualizerOptions,
} from "@zag-js/virtualizer"
import { createContext, onDestroy } from "svelte"

interface Store<Options> {
  subscribe: (listener: () => void) => () => void
  getSnapshot: () => number
  updateOptions: (options: Partial<Options>) => void
  init: (element: HTMLElement) => void
  destroy: () => void
}

type View<S> = S & { attach: (element: HTMLElement) => void }

/** The store itself, except that reading from it in a template or an effect follows its changes. */
function useStore<Options extends object, S extends Store<Options>>(
  props: MaybeGetter<Options>,
  create: (options: Options) => S,
): View<S> {
  const locale = useLocaleContext()
  const options = (): Options => ({
    dir: locale.dir,
    normalizeProps,
    ...(typeof props === "function" ? (props as () => Options)() : props),
  })
  const store = create(options())
  const snapshot = useSyncExternalStore(store.subscribe, store.getSnapshot)
  $effect.pre(() => store.updateOptions(options()))
  onDestroy(() => store.destroy())

  const attach = (element: HTMLElement) => store.init(element)
  const bound = new Map<PropertyKey, unknown>()
  return new Proxy(store, {
    get(target, key) {
      if (key === "attach") return attach
      snapshot()
      const value = Reflect.get(target, key, target)
      if (typeof value !== "function") return value
      if (!bound.has(key)) bound.set(key, value.bind(target))
      return bound.get(key)
    },
  }) as View<S>
}

export const useListVirtualizer = (props: MaybeGetter<ListVirtualizerOptions>) =>
  useStore(props, (options) => new ListVirtualizer(options))

export const useGridVirtualizer = (props: MaybeGetter<GridVirtualizerOptions>) =>
  useStore(props, (options) => new GridVirtualizer(options))

export const useWindowVirtualizer = (props: MaybeGetter<WindowVirtualizerOptions>) =>
  useStore(props, (options) => new WindowVirtualizer(options))

export type UseListVirtualizerReturn = View<ListVirtualizer>
export type UseGridVirtualizerReturn = View<GridVirtualizer>
export type UseWindowVirtualizerReturn = View<WindowVirtualizer>

export const [useListVirtualizerContext, provideListVirtualizer] = createContext<() => UseListVirtualizerReturn>()
export const [useGridVirtualizerContext, provideGridVirtualizer] = createContext<() => UseGridVirtualizerReturn>()
export const [useGridVirtualizerRowContext, provideGridVirtualizerRow] = createContext<() => VirtualRow>()
export const [useWindowVirtualizerContext, provideWindowVirtualizer] = createContext<() => UseWindowVirtualizerReturn>()
