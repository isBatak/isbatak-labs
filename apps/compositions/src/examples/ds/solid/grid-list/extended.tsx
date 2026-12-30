import { createListCollection, GridList } from "@isbatak/solid-ui/grid-list"
import { Stack } from "@isbatak/solid-ui/stack"
import { Text } from "@isbatak/solid-ui/text"
import { createSignal } from "solid-js"

const files = createListCollection({ items: ["Q3 report.pdf", "Budget.xlsx", "Cover art.png"] })

export function GridListExtendedDemo() {
  const [value, setValue] = createSignal(["Q3 report.pdf"])

  return (
    <Stack gap="3" w="full" maxW="sm">
      <GridList.Root
        collection={files}
        selectionMode="extended"
        value={value()}
        onValueChange={(details) => setValue(details.value)}
      >
        <GridList.Label>Files</GridList.Label>
        <GridList.Content>
          <GridList.Item item="Q3 report.pdf">
            <GridList.Cell>
              <GridList.ItemCheckbox />
              <GridList.ItemText>Q3 report.pdf</GridList.ItemText>
            </GridList.Cell>
          </GridList.Item>
          <GridList.Item item="Budget.xlsx">
            <GridList.Cell>
              <GridList.ItemCheckbox />
              <GridList.ItemText>Budget.xlsx</GridList.ItemText>
            </GridList.Cell>
          </GridList.Item>
          <GridList.Item item="Cover art.png">
            <GridList.Cell>
              <GridList.ItemCheckbox />
              <GridList.ItemText>Cover art.png</GridList.ItemText>
            </GridList.Cell>
          </GridList.Item>
        </GridList.Content>
      </GridList.Root>
      <Text textStyle="sm" color="fg.muted">
        Selected: {value().length > 0 ? value().join(", ") : "none"}
      </Text>
    </Stack>
  )
}
