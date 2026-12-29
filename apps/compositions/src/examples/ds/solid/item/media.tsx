import { Avatar } from "@isbatak/solid-ui/avatar"
import { Icon } from "@isbatak/solid-ui/icon"
import { Image } from "@isbatak/solid-ui/image"
import { Item } from "@isbatak/solid-ui/item"
import { Stack } from "@isbatak/solid-ui/stack"

export function ItemMediaDemo() {
  return (
    <Stack gap="4" maxW="sm">
      <Item.Root surface="outline">
        <Item.Media>
          <Icon name="lock" />
        </Item.Media>
        <Item.Content>
          <Item.Title>Privacy</Item.Title>
          <Item.Description>Decide who can see your profile</Item.Description>
        </Item.Content>
      </Item.Root>
      <Item.Root surface="outline">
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
      <Item.Root surface="outline">
        <Item.Media>
          <Image
            src="https://upload.wikimedia.org/wikipedia/commons/thumb/5/59/Monet_-_Impression%2C_Sunrise.jpg/330px-Monet_-_Impression%2C_Sunrise.jpg"
            alt="Impression, Sunrise by Claude Monet"
            boxSize="12"
            objectFit="cover"
            borderRadius="l1"
          />
        </Item.Media>
        <Item.Content>
          <Item.Title>Impression, Sunrise</Item.Title>
          <Item.Description>Oil on canvas, 1872</Item.Description>
        </Item.Content>
      </Item.Root>
    </Stack>
  )
}
