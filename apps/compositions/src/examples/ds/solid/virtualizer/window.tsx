import { WindowVirtualizer, useWindowVirtualizer } from "@isbatak/solid-ui/virtualizer"
import { For } from "solid-js"

const items = Array.from({ length: 10000 }, (_, index) => `Item ${index + 1}`)

export function VirtualizerWindowDemo() {
  const virtualizer = useWindowVirtualizer({
    count: items.length,
    estimatedItemSize: () => 48,
  })

  return (
    <WindowVirtualizer.Root value={virtualizer} striped maxW="xl">
      <WindowVirtualizer.Content>
        <For keyed={false} each={virtualizer.getVirtualItems()}>
          {(item) => <WindowVirtualizer.Item item={item()}>{items[item().index]}</WindowVirtualizer.Item>}
        </For>
      </WindowVirtualizer.Content>
    </WindowVirtualizer.Root>
  )
}
