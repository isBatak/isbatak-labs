import { Icon } from "@isbatak/solid-ui/icon"
import { Item } from "@isbatak/solid-ui/item"

export function ItemDisabledDemo() {
  return (
    <Item.Root
      surface="outline"
      maxW="sm"
      asChild={(props) => (
        <a {...props()} aria-disabled="true" data-disabled="">
          <Item.Media>
            <Icon name="delete" />
          </Item.Media>
          <Item.Content>
            <Item.Title>Delete account</Item.Title>
          </Item.Content>
        </a>
      )}
    />
  )
}
