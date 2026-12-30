<script lang="ts">
  import { Autocomplete, createListCollection, useFilter } from "@isbatak/svelte-ui/autocomplete"
  import { Portal } from "@isbatak/svelte-ui/portal"
  import { css } from "styled-system/css"

  const painters = ["Claude Monet", "Edgar Degas", "Berthe Morisot", "Paul Cézanne", "Mary Cassatt", "Camille Pissarro"]

  const filters = useFilter({ sensitivity: "base" })
  let value = $state("")
  const collection = $derived(
    createListCollection({ items: painters.filter((painter) => filters.startsWith(painter, value)) }),
  )
</script>

<Autocomplete.Root {collection} mode="both" bind:value class={css({ maxW: "xs" })}>
  <Autocomplete.Label>Painter</Autocomplete.Label>
  <Autocomplete.Control>
    <Autocomplete.Input placeholder="Type a name" />
    <Autocomplete.IndicatorGroup>
      <Autocomplete.ClearTrigger />
    </Autocomplete.IndicatorGroup>
  </Autocomplete.Control>
  <Portal>
    <Autocomplete.Positioner>
      <Autocomplete.Content>
        <Autocomplete.Empty>No painters found</Autocomplete.Empty>
        <Autocomplete.List>
          {#each collection.items as painter (painter)}
            <Autocomplete.Item item={painter}>
              <Autocomplete.ItemText>{painter}</Autocomplete.ItemText>
            </Autocomplete.Item>
          {/each}
        </Autocomplete.List>
      </Autocomplete.Content>
    </Autocomplete.Positioner>
  </Portal>
</Autocomplete.Root>
