import { ListVirtualizer, useListVirtualizer } from "@isbatak/solid-ui/virtualizer"
import { For } from "solid-js"

const items = Array.from({ length: 10000 }, (_, index) => `Item ${index + 1}`)

export function VirtualizerDemo() {
  const virtualizer = useListVirtualizer({
    observeScrollElementSize: true,
    count: items.length,
    estimatedItemSize: () => 48,
  })

  return (
    <ListVirtualizer.Root value={virtualizer} striped h="96" maxW="xl">
      <ListVirtualizer.Content>
        <For keyed={false} each={virtualizer.getVirtualItems()}>
          {(item) => <ListVirtualizer.Item item={item()}>{items[item().index]}</ListVirtualizer.Item>}
        </For>
      </ListVirtualizer.Content>
    </ListVirtualizer.Root>
  )
}
