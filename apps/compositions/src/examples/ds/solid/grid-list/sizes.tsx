import { createListCollection, GridList } from "@isbatak/solid-ui/grid-list"
import { Stack } from "@isbatak/solid-ui/stack"

const files = createListCollection({ items: ["Q3 report.pdf", "Budget.xlsx", "Cover art.png"] })

export function GridListSizesDemo() {
  return (
    <Stack gap="5" w="full" maxW="sm">
      <GridList.Root collection={files} selectionMode="multiple" defaultValue={["Budget.xlsx"]} size="sm">
        <GridList.Label>size sm</GridList.Label>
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
      <GridList.Root collection={files} selectionMode="multiple" defaultValue={["Budget.xlsx"]} size="md">
        <GridList.Label>size md</GridList.Label>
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
      <GridList.Root collection={files} selectionMode="multiple" defaultValue={["Budget.xlsx"]} size="lg">
        <GridList.Label>size lg</GridList.Label>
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
    </Stack>
  )
}
