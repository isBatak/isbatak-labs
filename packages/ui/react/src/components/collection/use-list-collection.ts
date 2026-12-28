"use client"

import {
  type CollectionItem,
  type CollectionOptions,
  createListCollection,
  type ListCollection,
} from "@zag-js/collection"
import { useMemo, useRef, useState } from "react"

export { createListCollection }

export interface UseListCollectionProps<T extends CollectionItem> extends Omit<CollectionOptions<T>, "items"> {
  /** The items to start with. */
  initialItems?: readonly T[] | undefined
  /** Whether an item stays while filtering. */
  filter?: ((itemText: string, filterText: string, item: T) => boolean) | undefined
  /** How many items the collection holds at most. */
  limit?: number | undefined
}

export function useListCollection<T extends CollectionItem>(props: UseListCollectionProps<T>) {
  const { initialItems = [], filter, limit, ...options } = props
  const [items, setItems] = useState(initialItems)
  const [filterText, setFilterText] = useState("")
  const latest = useRef({ items, initialItems, options })
  latest.current = { items, initialItems, options }

  const collection = useMemo(() => {
    const create = (items: readonly T[]) => createListCollection<T>({ ...latest.current.options, items })
    const filtered =
      filterText && filter
        ? create(items).filter((itemText, _index, item) => filter(itemText, filterText, item)).items
        : items
    return create(limit == null ? filtered : filtered.slice(0, limit))
  }, [items, filterText, filter, limit])

  const actions = useMemo(() => {
    const set = (items: readonly T[]) => {
      latest.current.items = items
      setItems(items)
      setFilterText("")
    }
    const change =
      <A extends unknown[]>(
        update: (collection: ListCollection<T>, ...args: A) => { items: Iterable<T> | readonly T[] },
      ) =>
      (...args: A) =>
        set([
          ...update(createListCollection<T>({ ...latest.current.options, items: latest.current.items }), ...args).items,
        ])
    return {
      /** Keeps the items that match, until the items change. */
      filter: (text: string) => setFilterText(text || ""),
      set,
      reset: () => set(latest.current.initialItems),
      clear: () => set([]),
      insert: change((list, index: number, ...items: T[]) => list.insert(index, ...items)),
      insertBefore: change((list, value: string, ...items: T[]) => list.insertBefore(value, ...items)),
      insertAfter: change((list, value: string, ...items: T[]) => list.insertAfter(value, ...items)),
      remove: change((list, ...itemsOrValues: T[] | string[]) => list.remove(...itemsOrValues)),
      move: change((list, value: string, to: number) => list.move(value, to)),
      moveBefore: change((list, value: string, ...values: string[]) => list.moveBefore(value, ...values)),
      moveAfter: change((list, value: string, ...values: string[]) => list.moveAfter(value, ...values)),
      reorder: change((list, from: number, to: number) => list.reorder(from, to)),
      append: change((list, ...items: T[]) => list.append(...items)),
      prepend: change((list, ...items: T[]) => list.prepend(...items)),
      upsert: change((list, value: string, item: T, mode: "append" | "prepend" = "append") =>
        list.upsert(value, item, mode),
      ),
      update: change((list, value: string, item: T) => list.update(value, item)),
    }
  }, [])

  return { collection, ...actions }
}

export type UseListCollectionReturn<T extends CollectionItem> = ReturnType<typeof useListCollection<T>>
