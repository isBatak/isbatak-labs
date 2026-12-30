import { createListCollection, GridList } from "@isbatak/solid-ui/grid-list"
import { Text } from "@isbatak/solid-ui/text"

const people = createListCollection({ items: ["Claude Monet", "Berthe Morisot", "Johannes Vermeer", "Judith Leyster"] })

export function GridListGroupsDemo() {
  return (
    <GridList.Root collection={people} selectionMode="multiple" maxW="sm">
      <GridList.Label>Painters</GridList.Label>
      <GridList.Content>
        <GridList.ItemGroup>
          <GridList.ItemGroupLabel>Impressionism</GridList.ItemGroupLabel>
          <GridList.Item item="Claude Monet">
            <GridList.Cell>
              <GridList.ItemCheckbox />
              <GridList.ItemText>Claude Monet</GridList.ItemText>
              <Text textStyle="sm" color="fg.muted">
                1840–1926
              </Text>
            </GridList.Cell>
          </GridList.Item>
          <GridList.Item item="Berthe Morisot">
            <GridList.Cell>
              <GridList.ItemCheckbox />
              <GridList.ItemText>Berthe Morisot</GridList.ItemText>
              <Text textStyle="sm" color="fg.muted">
                1841–1895
              </Text>
            </GridList.Cell>
          </GridList.Item>
        </GridList.ItemGroup>
        <GridList.ItemGroup>
          <GridList.ItemGroupLabel>Dutch Golden Age</GridList.ItemGroupLabel>
          <GridList.Item item="Johannes Vermeer">
            <GridList.Cell>
              <GridList.ItemCheckbox />
              <GridList.ItemText>Johannes Vermeer</GridList.ItemText>
              <Text textStyle="sm" color="fg.muted">
                1632–1675
              </Text>
            </GridList.Cell>
          </GridList.Item>
          <GridList.Item item="Judith Leyster">
            <GridList.Cell>
              <GridList.ItemCheckbox />
              <GridList.ItemText>Judith Leyster</GridList.ItemText>
              <Text textStyle="sm" color="fg.muted">
                1609–1660
              </Text>
            </GridList.Cell>
          </GridList.Item>
        </GridList.ItemGroup>
      </GridList.Content>
    </GridList.Root>
  )
}
