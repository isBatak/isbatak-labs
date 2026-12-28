import type { MaybeGetter } from "@isbatak/ark-kit/svelte"
import {
  type CollectionItem,
  type CollectionOptions,
  createListCollection,
  type ListCollection,
} from "@zag-js/collection"
import { untrack } from "svelte"

export { createListCollection }

export interface UseListCollectionProps<T extends CollectionItem> extends Omit<CollectionOptions<T>, "items"> {
  /** The items to start with. */
  initialItems?: readonly T[] | undefined
  /** Whether an item stays while filtering. */
  filter?: ((itemText: string, filterText: string, item: T) => boolean) | undefined
  /** How many items the collection holds at most. */
  limit?: number | undefined
}

export function useListCollection<T extends CollectionItem>(props: MaybeGetter<UseListCollectionProps<T>>) {
  const own = $derived(typeof props === "function" ? props() : props)
  const create = (items: readonly T[]) => {
    const { initialItems: _items, filter: _filter, limit: _limit, ...options } = own
    return createListCollection<T>({ ...options, items })
  }
  let items = $state.raw<readonly T[]>(untrack(() => own.initialItems ?? []))
  let filterText = $state("")

  const collection = $derived.by(() => {
    const { filter, limit } = own
    const text = filterText
    const filtered =
      text && filter ? create(items).filter((itemText, _index, item) => filter(itemText, text, item)).items : items
    return create(limit == null ? filtered : filtered.slice(0, limit))
  })

  const set = (next: readonly T[]) => {
    items = next
    filterText = ""
  }

  const change =
    <A extends unknown[]>(
      update: (collection: ListCollection<T>, ...args: A) => { items: Iterable<T> | readonly T[] },
    ) =>
    (...args: A) =>
      set([...update(create(items), ...args).items])

  return {
    get collection() {
      return collection
    },
    /** Keeps the items that match, until the items change. */
    filter: (text: string) => {
      filterText = text || ""
    },
    set,
    reset: () => set(own.initialItems ?? []),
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
}

export type UseListCollectionReturn<T extends CollectionItem> = ReturnType<typeof useListCollection<T>>
