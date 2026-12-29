import { Icon } from "@isbatak/solid-ui/icon"
import { Item } from "@isbatak/solid-ui/item"

export function ItemDemo() {
  return (
    <Item.Root
      maxW="sm"
      asChild={(props) => (
        <a {...props()} href="#notifications">
          <Item.Media>
            <Icon name="bell" />
          </Item.Media>
          <Item.Content>
            <Item.Title>Notifications</Item.Title>
            <Item.Description>Choose what you hear about</Item.Description>
          </Item.Content>
          <Item.Actions>
            <Icon name="chevron-right" />
          </Item.Actions>
        </a>
      )}
    />
  )
}
