import { Icon } from "@isbatak/react-ui/icon"
import { Item } from "@isbatak/react-ui/item"

export function ItemDemo() {
  return (
    <Item.Root asChild maxW="sm">
      <a href="#notifications">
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
    </Item.Root>
  )
}
