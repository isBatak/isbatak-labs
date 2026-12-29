import { Button } from "@isbatak/solid-ui/button"
import { Image } from "@isbatak/solid-ui/image"
import { Item } from "@isbatak/solid-ui/item"

export function ItemHeaderFooterDemo() {
  return (
    <Item.Root size="lg" surface="outline" maxW="xs">
      <Item.Header>
        <Image
          src="https://upload.wikimedia.org/wikipedia/commons/thumb/5/59/Monet_-_Impression%2C_Sunrise.jpg/1280px-Monet_-_Impression%2C_Sunrise.jpg"
          alt="Impression, Sunrise by Claude Monet"
          w="full"
          aspectRatio="wide"
          objectFit="cover"
          borderRadius="l2"
        />
      </Item.Header>
      <Item.Content>
        <Item.Title>Impression, Sunrise</Item.Title>
        <Item.Description>Claude Monet</Item.Description>
      </Item.Content>
      <Item.Actions>1872</Item.Actions>
      <Item.Footer>
        <Button size="sm" variant="outline">
          View painting
        </Button>
      </Item.Footer>
    </Item.Root>
  )
}
