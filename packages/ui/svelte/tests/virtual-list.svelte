<script lang="ts">
  import { ListVirtualizer, useListVirtualizer } from "../src/components/virtualizer"

  let { state }: { state: { count: number } } = $props()
  const virtualizer = useListVirtualizer(() => ({
    count: state.count,
    estimatedItemSize: () => 40,
    initialSize: 400,
  }))
</script>

<output>{virtualizer.getTotalSize()}</output>
<ListVirtualizer.Root value={virtualizer}>
  <ListVirtualizer.Content>
    {#each virtualizer.getVirtualItems() as item (item.key)}
      <ListVirtualizer.Item {item}>Item {item.index}</ListVirtualizer.Item>
    {/each}
  </ListVirtualizer.Content>
</ListVirtualizer.Root>
