import { Stack } from "@isbatak/solid-ui/stack"
import { ListVirtualizer, useListVirtualizer } from "@isbatak/solid-ui/virtualizer"
import { For } from "solid-js"

const items = Array.from({ length: 1000 }, (_, index) => `Item ${index + 1}`)

export function VirtualizerSizesDemo() {
  const sm = useListVirtualizer({ observeScrollElementSize: true, count: items.length, estimatedItemSize: () => 40 })
  const md = useListVirtualizer({ observeScrollElementSize: true, count: items.length, estimatedItemSize: () => 48 })
  const lg = useListVirtualizer({ observeScrollElementSize: true, count: items.length, estimatedItemSize: () => 56 })

  return (
    <Stack gap="6" maxW="xl">
      <ListVirtualizer.Root value={sm} size="sm" striped h="40">
        <ListVirtualizer.Content>
          <For keyed={false} each={sm.getVirtualItems()}>
            {(item) => <ListVirtualizer.Item item={item()}>{items[item().index]}</ListVirtualizer.Item>}
          </For>
        </ListVirtualizer.Content>
      </ListVirtualizer.Root>
      <ListVirtualizer.Root value={md} size="md" striped h="48">
        <ListVirtualizer.Content>
          <For keyed={false} each={md.getVirtualItems()}>
            {(item) => <ListVirtualizer.Item item={item()}>{items[item().index]}</ListVirtualizer.Item>}
          </For>
        </ListVirtualizer.Content>
      </ListVirtualizer.Root>
      <ListVirtualizer.Root value={lg} size="lg" striped h="56">
        <ListVirtualizer.Content>
          <For keyed={false} each={lg.getVirtualItems()}>
            {(item) => <ListVirtualizer.Item item={item()}>{items[item().index]}</ListVirtualizer.Item>}
          </For>
        </ListVirtualizer.Content>
      </ListVirtualizer.Root>
    </Stack>
  )
}
