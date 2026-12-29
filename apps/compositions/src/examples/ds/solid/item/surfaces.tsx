import { Icon } from "@isbatak/solid-ui/icon"
import { Item } from "@isbatak/solid-ui/item"
import { Stack } from "@isbatak/solid-ui/stack"

export function ItemSurfacesDemo() {
  return (
    <Stack gap="4" maxW="sm" p="4" bg="bg.panel" borderRadius="l3">
      <Item.Root
        surface="plain"
        asChild={(props) => (
          <a {...props()} href="#plain">
            <Item.Content>
              <Item.Title>Plain</Item.Title>
              <Item.Description>No background until you hover it</Item.Description>
            </Item.Content>
            <Item.Actions>
              <Icon name="chevron-right" />
            </Item.Actions>
          </a>
        )}
      />
      <Item.Root
        surface="subtle"
        asChild={(props) => (
          <a {...props()} href="#subtle">
            <Item.Content>
              <Item.Title>Subtle</Item.Title>
              <Item.Description>A faint background at rest</Item.Description>
            </Item.Content>
            <Item.Actions>
              <Icon name="chevron-right" />
            </Item.Actions>
          </a>
        )}
      />
      <Item.Root
        surface="outline"
        asChild={(props) => (
          <a {...props()} href="#outline">
            <Item.Content>
              <Item.Title>Outline</Item.Title>
              <Item.Description>A border and no background</Item.Description>
            </Item.Content>
            <Item.Actions>
              <Icon name="chevron-right" />
            </Item.Actions>
          </a>
        )}
      />
    </Stack>
  )
}
