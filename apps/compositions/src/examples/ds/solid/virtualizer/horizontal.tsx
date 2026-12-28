import { ListVirtualizer, useListVirtualizer } from "@isbatak/solid-ui/virtualizer"
import { For } from "solid-js"

const items = Array.from({ length: 10000 }, (_, index) => `${index + 1}`)

export function VirtualizerHorizontalDemo() {
  const virtualizer = useListVirtualizer({
    observeScrollElementSize: true,
    count: items.length,
    orientation: "horizontal",
    estimatedItemSize: () => 80,
  })

  return (
    <ListVirtualizer.Root value={virtualizer} orientation="horizontal" striped h="48" maxW="xl">
      <ListVirtualizer.Content>
        <For keyed={false} each={virtualizer.getVirtualItems()}>
          {(item) => <ListVirtualizer.Item item={item()}>{items[item().index]}</ListVirtualizer.Item>}
        </For>
      </ListVirtualizer.Content>
    </ListVirtualizer.Root>
  )
}
