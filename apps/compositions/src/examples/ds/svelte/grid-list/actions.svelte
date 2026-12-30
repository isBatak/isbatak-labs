<script lang="ts">
  import { IconButton } from "@isbatak/svelte-ui/button"
  import { createListCollection, GridList } from "@isbatak/svelte-ui/grid-list"
  import { Icon } from "@isbatak/svelte-ui/icon"
  import { Stack } from "@isbatak/svelte-ui/stack"
  import { Text } from "@isbatak/svelte-ui/text"

  let files = $state(["Q3 report.pdf", "Budget.xlsx", "Cover art.png"])
  let opened = $state("")
  const collection = $derived(createListCollection({ items: files }))
</script>

<Stack gap="3" w="full" maxW="sm">
  <GridList.Root {collection} selectionMode="none" onAction={(details) => (opened = details.value)}>
    <GridList.Label>Files</GridList.Label>
    <GridList.Content>
      {#each files as file (file)}
        <GridList.Item item={file}>
          <GridList.Cell>
            <GridList.ItemText>{file}</GridList.ItemText>
            <IconButton size="xs" variant="ghost" aria-label={`Download ${file}`}>
              <Icon name="download" />
            </IconButton>
            <IconButton
              size="xs"
              variant="ghost"
              aria-label={`Delete ${file}`}
              onclick={() => (files = files.filter((name) => name !== file))}
            >
              <Icon name="delete" />
            </IconButton>
          </GridList.Cell>
        </GridList.Item>
      {/each}
      <GridList.Empty>No files left</GridList.Empty>
    </GridList.Content>
  </GridList.Root>
  <Text textStyle="sm" color="fg.muted">Opened: {opened || "none"}</Text>
</Stack>
