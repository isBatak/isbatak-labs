import { createListCollection, GridList } from "@isbatak/solid-ui/grid-list"

const files = createListCollection({
  items: ["Q3 report.pdf", "Budget.xlsx", "Cover art.png"],
  isItemDisabled: (item) => item === "Budget.xlsx",
})

export function GridListDisabledItemDemo() {
  return (
    <GridList.Root collection={files} selectionMode="multiple" maxW="sm">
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
  )
}
