<script lang="ts">
  import { Autocomplete, createListCollection } from "@isbatak/svelte-ui/autocomplete"
  import { Portal } from "@isbatak/svelte-ui/portal"
  import { css } from "styled-system/css"

  const painters = createListCollection({ items: ["Claude Monet", "Edgar Degas", "Berthe Morisot"] })
</script>

<Autocomplete.Root
  collection={painters}
  mode="none"
  openOnClick
  disabled
  defaultValue="Claude Monet"
  class={css({ maxW: "xs" })}
>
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
        <Autocomplete.List>
          <Autocomplete.Item item="Claude Monet">
            <Autocomplete.ItemText>Claude Monet</Autocomplete.ItemText>
          </Autocomplete.Item>
          <Autocomplete.Item item="Edgar Degas">
            <Autocomplete.ItemText>Edgar Degas</Autocomplete.ItemText>
          </Autocomplete.Item>
          <Autocomplete.Item item="Berthe Morisot">
            <Autocomplete.ItemText>Berthe Morisot</Autocomplete.ItemText>
          </Autocomplete.Item>
        </Autocomplete.List>
      </Autocomplete.Content>
    </Autocomplete.Positioner>
  </Portal>
</Autocomplete.Root>
