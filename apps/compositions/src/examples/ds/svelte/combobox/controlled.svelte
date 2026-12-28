<script lang="ts">
  import { Combobox, useFilter, useListCollection } from "@isbatak/svelte-ui/combobox"
  import { Portal } from "@isbatak/svelte-ui/portal"
  import { Stack } from "@isbatak/svelte-ui/stack"
  import { Text } from "@isbatak/svelte-ui/text"

  const frameworks = ["React", "Vue", "Solid", "Svelte", "Angular", "Preact", "Qwik", "Lit"]

  let value = $state<string[]>(["Vue"])
  const filters = useFilter({ sensitivity: "base" })
  const list = useListCollection({ initialItems: frameworks, filter: filters.contains })
</script>

<Stack gap="3" w="full" maxW="xs">
  <Combobox.Root
    collection={list.collection}
    {value}
    onValueChange={(details) => (value = details.value)}
    onInputValueChange={(details) => list.filter(details.inputValue)}
  >
    <Combobox.Label>Framework</Combobox.Label>
    <Combobox.Control>
      <Combobox.Input placeholder="Type to search" />
      <Combobox.IndicatorGroup>
        <Combobox.ClearTrigger />
        <Combobox.Trigger />
      </Combobox.IndicatorGroup>
    </Combobox.Control>
    <Portal>
      <Combobox.Positioner>
        <Combobox.Content>
          <Combobox.Empty>No frameworks found</Combobox.Empty>
          <Combobox.List>
            {#each list.collection.items as framework (framework)}
              <Combobox.Item item={framework}>
                <Combobox.ItemText>{framework}</Combobox.ItemText>
                <Combobox.ItemIndicator />
              </Combobox.Item>
            {/each}
          </Combobox.List>
        </Combobox.Content>
      </Combobox.Positioner>
    </Portal>
  </Combobox.Root>
  <Text textStyle="sm" color="fg.muted">Selected: {value.length > 0 ? value.join(", ") : "none"}</Text>
</Stack>
