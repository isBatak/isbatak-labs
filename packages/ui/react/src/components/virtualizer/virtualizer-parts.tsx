"use client"

import { ark, type HTMLArkProps } from "@isbatak/ark-kit/react/factory"
import { useLocaleContext } from "@isbatak/ark-kit/react"
import { mergeProps, normalizeProps } from "@zag-js/react"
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
import {
  type Context,
  createContext,
  type ReactNode,
  type Ref,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react"

type Store = GridStore | ListStore | WindowStore

type View<S extends Store> = S & { ref: (element: HTMLElement | null) => void }

function useStore<S extends Store>(create: () => S): View<S> {
  const [store] = useState(create)
  const version = useSyncExternalStore(store.subscribe, store.getSnapshot, () => 0)
  const ref = useCallback(
    (element: HTMLElement | null) => {
      if (element) store.init(element)
    },
    [store],
  )
  useEffect(() => () => store.destroy(), [store])
  return useMemo(
    () =>
      new Proxy(store, {
        get(target, key) {
          if (key === "ref") return ref
          const value = Reflect.get(target, key, target)
          return typeof value === "function" ? value.bind(target) : value
        },
      }) as View<S>,
    [store, ref, version],
  )
}

function useSharedOptions() {
  return { id: useId(), dir: useLocaleContext().dir, normalizeProps }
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

type DivProps = HTMLArkProps<"div"> & { ref?: Ref<HTMLDivElement> | undefined }

function useRequired<T>(context: Context<T | null>, name: string) {
  const value = useContext(context)
  if (!value) throw new Error(`${name} parts must be inside ${name}.Root`)
  return value
}

function useRefs(...refs: (Ref<HTMLDivElement> | ((element: HTMLElement | null) => void) | undefined)[]) {
  return useCallback((element: HTMLDivElement | null) => {
    for (const ref of refs) {
      if (typeof ref === "function") ref(element)
      else if (ref) ref.current = element
    }
  }, refs)
}

const ListContext = createContext<UseListVirtualizerReturn | null>(null)
export const useListVirtualizerContext = () => useRequired(ListContext, "ListVirtualizer")

const GridContext = createContext<UseGridVirtualizerReturn | null>(null)
export const useGridVirtualizerContext = () => useRequired(GridContext, "GridVirtualizer")

const GridRowContext = createContext<VirtualRow | null>(null)
export const useGridVirtualizerRowContext = () => useRequired(GridRowContext, "GridVirtualizer.Row")

const WindowContext = createContext<UseWindowVirtualizerReturn | null>(null)
export const useWindowVirtualizerContext = () => useRequired(WindowContext, "WindowVirtualizer")

type RootProps<V> = DivProps & { value: V }

type ItemProps = DivProps & { item: VirtualItem }

function ListRoot({ value, ref, ...props }: RootProps<UseListVirtualizerReturn>) {
  const refs = useRefs(value.ref, ref)
  return (
    <ListContext.Provider value={value}>
      <ark.div {...mergeProps(value.getRootProps(), props)} ref={refs} />
    </ListContext.Provider>
  )
}

function ListContent(props: DivProps) {
  return <ark.div {...mergeProps(useListVirtualizerContext().getContentProps(), props)} />
}

function ListItem({ item, ...props }: ItemProps) {
  return <ark.div {...mergeProps(useListVirtualizerContext().getItemProps(item), props)} />
}

export const ListVirtualizer = {
  Root: ListRoot,
  Content: ListContent,
  Item: ListItem,
  Context: ({ children }: { children: (virtualizer: UseListVirtualizerReturn) => ReactNode }) =>
    children(useListVirtualizerContext()),
}

function GridRoot({ value, ref, ...props }: RootProps<UseGridVirtualizerReturn>) {
  const refs = useRefs(value.ref, ref)
  return (
    <GridContext.Provider value={value}>
      <ark.div {...mergeProps(value.getRootProps(), props)} ref={refs} />
    </GridContext.Provider>
  )
}

function GridContent(props: DivProps) {
  return <ark.div {...mergeProps(useGridVirtualizerContext().getContentProps(), props)} />
}

function GridRow({ row, ...props }: DivProps & { row: VirtualRow }) {
  return (
    <GridRowContext.Provider value={row}>
      <ark.div {...mergeProps(useGridVirtualizerContext().getRowProps(row), props)} />
    </GridRowContext.Provider>
  )
}

function GridCell({ column, ...props }: DivProps & { column: VirtualColumn }) {
  const row = useGridVirtualizerRowContext()
  return <ark.div {...mergeProps(useGridVirtualizerContext().getCellProps(row, column), props)} />
}

export const GridVirtualizer = {
  Root: GridRoot,
  Content: GridContent,
  Row: GridRow,
  Cell: GridCell,
  Context: ({ children }: { children: (virtualizer: UseGridVirtualizerReturn) => ReactNode }) =>
    children(useGridVirtualizerContext()),
}

function WindowRoot({ value, ref, ...props }: RootProps<UseWindowVirtualizerReturn>) {
  const refs = useRefs(value.ref, ref)
  return (
    <WindowContext.Provider value={value}>
      <ark.div {...mergeProps(value.getRootProps(), props)} ref={refs} />
    </WindowContext.Provider>
  )
}

function WindowContent(props: DivProps) {
  return <ark.div {...mergeProps(useWindowVirtualizerContext().getContentProps(), props)} />
}

function WindowItem({ item, ...props }: ItemProps) {
  return <ark.div {...mergeProps(useWindowVirtualizerContext().getItemProps(item), props)} />
}

export const WindowVirtualizer = {
  Root: WindowRoot,
  Content: WindowContent,
  Item: WindowItem,
  Context: ({ children }: { children: (virtualizer: UseWindowVirtualizerReturn) => ReactNode }) =>
    children(useWindowVirtualizerContext()),
}
