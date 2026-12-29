import { Icon } from "@isbatak/react-ui/icon"
import { Item } from "@isbatak/react-ui/item"

export function ItemDisabledDemo() {
  return (
    <Item.Root asChild surface="outline" maxW="sm">
      <a aria-disabled="true" data-disabled="">
        <Item.Media>
          <Icon name="delete" />
        </Item.Media>
        <Item.Content>
          <Item.Title>Delete account</Item.Title>
        </Item.Content>
      </a>
    </Item.Root>
  )
}
