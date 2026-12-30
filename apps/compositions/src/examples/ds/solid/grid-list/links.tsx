import { createListCollection, GridList } from "@isbatak/solid-ui/grid-list"
import { Icon } from "@isbatak/solid-ui/icon"

const pages = createListCollection({ items: ["Overview", "Changelog", "Support"] })

export function GridListLinksDemo() {
  return (
    <GridList.Root collection={pages} selectionMode="none" maxW="sm">
      <GridList.Label>Pages</GridList.Label>
      <GridList.Content>
        <GridList.Item
          item="Overview"
          href="#overview"
          asChild={(props) => (
            <a {...props()} href="#overview">
              <GridList.Cell>
                <GridList.ItemText>Overview</GridList.ItemText>
                <Icon name="chevron-right" />
              </GridList.Cell>
            </a>
          )}
        />
        <GridList.Item
          item="Changelog"
          href="#changelog"
          asChild={(props) => (
            <a {...props()} href="#changelog">
              <GridList.Cell>
                <GridList.ItemText>Changelog</GridList.ItemText>
                <Icon name="chevron-right" />
              </GridList.Cell>
            </a>
          )}
        />
        <GridList.Item
          item="Support"
          href="#support"
          asChild={(props) => (
            <a {...props()} href="#support">
              <GridList.Cell>
                <GridList.ItemText>Support</GridList.ItemText>
                <Icon name="chevron-right" />
              </GridList.Cell>
            </a>
          )}
        />
      </GridList.Content>
    </GridList.Root>
  )
}
