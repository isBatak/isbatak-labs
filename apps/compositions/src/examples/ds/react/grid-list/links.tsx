import { createListCollection, GridList } from "@isbatak/react-ui/grid-list"
import { Icon } from "@isbatak/react-ui/icon"

const pages = createListCollection({ items: ["Overview", "Changelog", "Support"] })

export function GridListLinksDemo() {
  return (
    <GridList.Root collection={pages} selectionMode="none" maxW="sm">
      <GridList.Label>Pages</GridList.Label>
      <GridList.Content>
        <GridList.Item item="Overview" href="#overview" asChild>
          <a href="#overview">
            <GridList.Cell>
              <GridList.ItemText>Overview</GridList.ItemText>
              <Icon name="chevron-right" />
            </GridList.Cell>
          </a>
        </GridList.Item>
        <GridList.Item item="Changelog" href="#changelog" asChild>
          <a href="#changelog">
            <GridList.Cell>
              <GridList.ItemText>Changelog</GridList.ItemText>
              <Icon name="chevron-right" />
            </GridList.Cell>
          </a>
        </GridList.Item>
        <GridList.Item item="Support" href="#support" asChild>
          <a href="#support">
            <GridList.Cell>
              <GridList.ItemText>Support</GridList.ItemText>
              <Icon name="chevron-right" />
            </GridList.Cell>
          </a>
        </GridList.Item>
      </GridList.Content>
    </GridList.Root>
  )
}
