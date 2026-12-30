<script lang="ts">
  import { createListCollection, GridList } from "@isbatak/svelte-ui/grid-list"
  import { Icon } from "@isbatak/svelte-ui/icon"
  import { css } from "styled-system/css"

  const pages = createListCollection({ items: ["Overview", "Changelog", "Support"] })
</script>

<GridList.Root collection={pages} selectionMode="none" class={css({ maxW: "sm" })}>
  <GridList.Label>Pages</GridList.Label>
  <GridList.Content>
    <GridList.Item item="Overview" href="#overview">
      {#snippet asChild(props)}
        <a {...props()} href="#overview">
          <GridList.Cell>
            <GridList.ItemText>Overview</GridList.ItemText>
            <Icon name="chevron-right" />
          </GridList.Cell>
        </a>
      {/snippet}
    </GridList.Item>
    <GridList.Item item="Changelog" href="#changelog">
      {#snippet asChild(props)}
        <a {...props()} href="#changelog">
          <GridList.Cell>
            <GridList.ItemText>Changelog</GridList.ItemText>
            <Icon name="chevron-right" />
          </GridList.Cell>
        </a>
      {/snippet}
    </GridList.Item>
    <GridList.Item item="Support" href="#support">
      {#snippet asChild(props)}
        <a {...props()} href="#support">
          <GridList.Cell>
            <GridList.ItemText>Support</GridList.ItemText>
            <Icon name="chevron-right" />
          </GridList.Cell>
        </a>
      {/snippet}
    </GridList.Item>
  </GridList.Content>
</GridList.Root>
