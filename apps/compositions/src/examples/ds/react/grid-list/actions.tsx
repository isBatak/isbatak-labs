import { IconButton } from "@isbatak/react-ui/button"
import { createListCollection, GridList } from "@isbatak/react-ui/grid-list"
import { Icon } from "@isbatak/react-ui/icon"
import { Stack } from "@isbatak/react-ui/stack"
import { Text } from "@isbatak/react-ui/text"
import { useState } from "react"

export function GridListActionsDemo() {
  const [files, setFiles] = useState(["Q3 report.pdf", "Budget.xlsx", "Cover art.png"])
  const [opened, setOpened] = useState("")
  const collection = createListCollection({ items: files })

  return (
    <Stack gap="3" w="full" maxW="sm">
      <GridList.Root collection={collection} selectionMode="none" onAction={(details) => setOpened(details.value)}>
        <GridList.Label>Files</GridList.Label>
        <GridList.Content>
          {files.map((file) => (
            <GridList.Item key={file} item={file}>
              <GridList.Cell>
                <GridList.ItemText>{file}</GridList.ItemText>
                <IconButton size="xs" variant="ghost" aria-label={`Download ${file}`}>
                  <Icon name="download" />
                </IconButton>
                <IconButton
                  size="xs"
                  variant="ghost"
                  aria-label={`Delete ${file}`}
                  onClick={() => setFiles(files.filter((name) => name !== file))}
                >
                  <Icon name="delete" />
                </IconButton>
              </GridList.Cell>
            </GridList.Item>
          ))}
          <GridList.Empty>No files left</GridList.Empty>
        </GridList.Content>
      </GridList.Root>
      <Text textStyle="sm" color="fg.muted">
        Opened: {opened || "none"}
      </Text>
    </Stack>
  )
}
