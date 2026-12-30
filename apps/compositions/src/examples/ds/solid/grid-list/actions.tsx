import { IconButton } from "@isbatak/solid-ui/button"
import { createListCollection, GridList } from "@isbatak/solid-ui/grid-list"
import { Icon } from "@isbatak/solid-ui/icon"
import { Stack } from "@isbatak/solid-ui/stack"
import { Text } from "@isbatak/solid-ui/text"
import { createSignal, For } from "solid-js"

export function GridListActionsDemo() {
  const [files, setFiles] = createSignal(["Q3 report.pdf", "Budget.xlsx", "Cover art.png"])
  const [opened, setOpened] = createSignal("")
  const collection = () => createListCollection({ items: files() })

  return (
    <Stack gap="3" w="full" maxW="sm">
      <GridList.Root collection={collection()} selectionMode="none" onAction={(details) => setOpened(details.value)}>
        <GridList.Label>Files</GridList.Label>
        <GridList.Content>
          <For each={files()}>
            {(file) => (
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
                    onClick={() => setFiles(files().filter((name) => name !== file))}
                  >
                    <Icon name="delete" />
                  </IconButton>
                </GridList.Cell>
              </GridList.Item>
            )}
          </For>
          <GridList.Empty>No files left</GridList.Empty>
        </GridList.Content>
      </GridList.Root>
      <Text textStyle="sm" color="fg.muted">
        Opened: {opened() || "none"}
      </Text>
    </Stack>
  )
}
