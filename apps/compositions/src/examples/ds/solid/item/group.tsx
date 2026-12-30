import { Avatar } from "@isbatak/solid-ui/avatar"
import { Item } from "@isbatak/solid-ui/item"
import { Separator } from "@isbatak/solid-ui/separator"

export function ItemGroupDemo() {
  return (
    <Item.Group maxW="sm" borderWidth="1px" borderRadius="l3">
      <Item.Root>
        <Item.Media>
          <Avatar.Root>
            <Avatar.Fallback name="Claude Monet" />
            <Avatar.Image src="https://upload.wikimedia.org/wikipedia/commons/thumb/a/a4/Claude_Monet_1899_Nadar_crop.jpg/330px-Claude_Monet_1899_Nadar_crop.jpg" />
          </Avatar.Root>
        </Item.Media>
        <Item.Content>
          <Item.Title>Claude Monet</Item.Title>
          <Item.Description>Impressionism</Item.Description>
        </Item.Content>
      </Item.Root>
      <Separator />
      <Item.Root>
        <Item.Media>
          <Avatar.Root>
            <Avatar.Fallback name="Rembrandt van Rijn" />
            <Avatar.Image src="https://upload.wikimedia.org/wikipedia/commons/thumb/b/bd/Rembrandt_van_Rijn_-_Self-Portrait_-_Google_Art_Project.jpg/330px-Rembrandt_van_Rijn_-_Self-Portrait_-_Google_Art_Project.jpg" />
          </Avatar.Root>
        </Item.Media>
        <Item.Content>
          <Item.Title>Rembrandt van Rijn</Item.Title>
          <Item.Description>Dutch Golden Age</Item.Description>
        </Item.Content>
      </Item.Root>
      <Separator />
      <Item.Root>
        <Item.Media>
          <Avatar.Root>
            <Avatar.Fallback name="Élisabeth Vigée Le Brun" />
            <Avatar.Image src="https://upload.wikimedia.org/wikipedia/commons/thumb/3/35/Self-portrait_in_a_Straw_Hat_by_Elisabeth-Louise_Vig%C3%A9e-Lebrun.jpg/330px-Self-portrait_in_a_Straw_Hat_by_Elisabeth-Louise_Vig%C3%A9e-Lebrun.jpg" />
          </Avatar.Root>
        </Item.Media>
        <Item.Content>
          <Item.Title>Élisabeth Vigée Le Brun</Item.Title>
          <Item.Description>Rococo</Item.Description>
        </Item.Content>
      </Item.Root>
    </Item.Group>
  )
}
