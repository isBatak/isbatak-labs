<script lang="ts">
  import { Autocomplete, createListCollection, useFilter } from "@isbatak/svelte-ui/autocomplete"
  import { Portal } from "@isbatak/svelte-ui/portal"
  import { css } from "styled-system/css"

  const painters = [
    { label: "Claude Monet", value: "monet", movement: "Impressionism" },
    { label: "Berthe Morisot", value: "morisot", movement: "Impressionism" },
    { label: "Paul Cézanne", value: "cezanne", movement: "Post-Impressionism" },
    { label: "Paul Gauguin", value: "gauguin", movement: "Post-Impressionism" },
    { label: "Johannes Vermeer", value: "vermeer", movement: "Dutch Golden Age" },
    { label: "Judith Leyster", value: "leyster", movement: "Dutch Golden Age" },
  ]

  const filters = useFilter({ sensitivity: "base" })
  let value = $state("")
  const collection = $derived(
    createListCollection({
      items: painters.filter((painter) => filters.contains(painter.label, value)),
      groupBy: (painter) => painter.movement,
    }),
  )
</script>

<Autocomplete.Root {collection} bind:value class={css({ maxW: "xs" })}>
  <Autocomplete.Label>Painter</Autocomplete.Label>
  <Autocomplete.Control>
    <Autocomplete.Input placeholder="Type a name" />
    <Autocomplete.IndicatorGroup>
      <Autocomplete.ClearTrigger />
      <Autocomplete.Trigger />
    </Autocomplete.IndicatorGroup>
  </Autocomplete.Control>
  <Portal>
    <Autocomplete.Positioner>
      <Autocomplete.Content>
        <Autocomplete.Empty>No painters found</Autocomplete.Empty>
        <Autocomplete.List>
          {#each collection.group() as [movement, group] (movement)}
            <Autocomplete.ItemGroup>
              <Autocomplete.ItemGroupLabel>{movement}</Autocomplete.ItemGroupLabel>
              {#each group as painter (painter.value)}
                <Autocomplete.Item item={painter}>
                  <Autocomplete.ItemText>{painter.label}</Autocomplete.ItemText>
                </Autocomplete.Item>
              {/each}
            </Autocomplete.ItemGroup>
          {/each}
        </Autocomplete.List>
      </Autocomplete.Content>
    </Autocomplete.Positioner>
  </Portal>
</Autocomplete.Root>
