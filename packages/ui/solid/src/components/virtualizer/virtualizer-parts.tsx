import { ark, type HTMLArkProps, useLocaleContext } from "@isbatak/ark-kit/solid"
import { mergeProps, normalizeProps } from "@zag-js/solid"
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
import type { JSX } from "@solidjs/web"
import {
  type Context,
  createContext,
  createSignal,
  createUniqueId,
  omit,
  onCleanup,
  untrack,
  useContext,
} from "solid-js"

type Store = GridStore | ListStore | WindowStore

type View<S extends Store> = S & { ref: (element: HTMLElement) => void }

function useStore<S extends Store>(create: () => S): View<S> {
  const store = untrack(create)
  const [version, setVersion] = createSignal(0, { ownedWrite: true })
  const ref = (element: HTMLElement) => void store.init(element)
  onCleanup(store.subscribe(() => setVersion((count) => count + 1)))
  onCleanup(() => store.destroy())
  return new Proxy(store, {
    get(target, key) {
      if (key === "ref") return ref
      const value = Reflect.get(target, key, target)
      if (typeof value !== "function") return (version(), value)
      const reads = /^(get|is)/.test(String(key))
      return (...args: unknown[]) => {
        if (reads) version()
        return value.apply(target, args)
      }
    },
  }) as View<S>
}

function useSharedOptions() {
  const locale = useLocaleContext()
  return { id: createUniqueId(), dir: untrack(locale).dir, normalizeProps }
}

export function useListVirtualizer(options: ListVirtualizerOptions) {
  const shared = useSharedOptions()
  return useStore(() => new ListStore({ ...shared, ...options }))
}

export function useGridVirtualizer(options: GridVirtualizerOptions) {
  const shared = useSharedOptions()
  return useStore(() => new GridStore({ ...shared, ...options }))
}

export function useWindowVirtualizer(options: WindowVirtualizerOptions) {
  const shared = useSharedOptions()
  return useStore(() => new WindowStore({ ...shared, ...options }))
}

export type UseListVirtualizerReturn = View<ListStore>
export type UseGridVirtualizerReturn = View<GridStore>
export type UseWindowVirtualizerReturn = View<WindowStore>

type DivProps = HTMLArkProps<"div">

function useRequired<T>(context: Context<T | null>, name: string) {
  const value = useContext(context)
  if (!value) throw new Error(`${name} parts must be inside ${name}.Root`)
  return value
}

const ListContext = createContext<UseListVirtualizerReturn | null>(null)
export const useListVirtualizerContext = () => useRequired(ListContext, "ListVirtualizer")

const GridContext = createContext<UseGridVirtualizerReturn | null>(null)
export const useGridVirtualizerContext = () => useRequired(GridContext, "GridVirtualizer")

const GridRowContext = createContext<(() => VirtualRow) | null>(null)
export const useGridVirtualizerRowContext = () => useRequired(GridRowContext, "GridVirtualizer.Row")

const WindowContext = createContext<UseWindowVirtualizerReturn | null>(null)
export const useWindowVirtualizerContext = () => useRequired(WindowContext, "WindowVirtualizer")

type RootProps<V> = DivProps & { value: V }
type ItemProps = DivProps & { item: VirtualItem }
type ContextProps<V> = { children: (virtualizer: V) => JSX.Element }

function ListRoot(props: RootProps<UseListVirtualizerReturn>) {
  const value = untrack(() => props.value)
  const rest = omit(props, "value")
  return (
    <ListContext value={value}>
      <ark.div {...mergeProps(() => value.getRootProps(), rest)} ref={[value.ref, untrack(() => props.ref)]} />
    </ListContext>
  )
}

function ListContent(props: DivProps) {
  const virtualizer = useListVirtualizerContext()
  return <ark.div {...mergeProps(() => virtualizer.getContentProps(), props)} />
}

function ListItem(props: ItemProps) {
  const virtualizer = useListVirtualizerContext()
  const rest = omit(props, "item")
  return <ark.div {...mergeProps(() => virtualizer.getItemProps(props.item), rest)} />
}

export const ListVirtualizer = {
  Root: ListRoot,
  Content: ListContent,
  Item: ListItem,
  Context: (props: ContextProps<UseListVirtualizerReturn>) => props.children(useListVirtualizerContext()),
}

function GridRoot(props: RootProps<UseGridVirtualizerReturn>) {
  const value = untrack(() => props.value)
  const rest = omit(props, "value")
  return (
    <GridContext value={value}>
      <ark.div {...mergeProps(() => value.getRootProps(), rest)} ref={[value.ref, untrack(() => props.ref)]} />
    </GridContext>
  )
}

function GridContent(props: DivProps) {
  const virtualizer = useGridVirtualizerContext()
  return <ark.div {...mergeProps(() => virtualizer.getContentProps(), props)} />
}

function GridRow(props: DivProps & { row: VirtualRow }) {
  const virtualizer = useGridVirtualizerContext()
  const rest = omit(props, "row")
  return (
    <GridRowContext value={() => props.row}>
      <ark.div {...mergeProps(() => virtualizer.getRowProps(props.row), rest)} />
    </GridRowContext>
  )
}

function GridCell(props: DivProps & { column: VirtualColumn }) {
  const virtualizer = useGridVirtualizerContext()
  const row = useGridVirtualizerRowContext()
  const rest = omit(props, "column")
  return <ark.div {...mergeProps(() => virtualizer.getCellProps(row(), props.column), rest)} />
}

export const GridVirtualizer = {
  Root: GridRoot,
  Content: GridContent,
  Row: GridRow,
  Cell: GridCell,
  Context: (props: ContextProps<UseGridVirtualizerReturn>) => props.children(useGridVirtualizerContext()),
}

function WindowRoot(props: RootProps<UseWindowVirtualizerReturn>) {
  const value = untrack(() => props.value)
  const rest = omit(props, "value")
  return (
    <WindowContext value={value}>
      <ark.div {...mergeProps(() => value.getRootProps(), rest)} ref={[value.ref, untrack(() => props.ref)]} />
    </WindowContext>
  )
}

function WindowContent(props: DivProps) {
  const virtualizer = useWindowVirtualizerContext()
  return <ark.div {...mergeProps(() => virtualizer.getContentProps(), props)} />
}

function WindowItem(props: ItemProps) {
  const virtualizer = useWindowVirtualizerContext()
  const rest = omit(props, "item")
  return <ark.div {...mergeProps(() => virtualizer.getItemProps(props.item), rest)} />
}

export const WindowVirtualizer = {
  Root: WindowRoot,
  Content: WindowContent,
  Item: WindowItem,
  Context: (props: ContextProps<UseWindowVirtualizerReturn>) => props.children(useWindowVirtualizerContext()),
}
