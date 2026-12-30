import { Icon } from "@isbatak/react-ui/icon"
import { Item } from "@isbatak/react-ui/item"
import { Stack } from "@isbatak/react-ui/stack"

export function ItemVariantsDemo() {
  return (
    <Stack gap="6" maxW="xs">
      <Item.Group size="sm" variant="subtle" gap="0.5" p="2" bg="bg.panel" borderRadius="l3">
        <Item.Root asChild>
          <a href="#inbox" aria-current="page">
            <Item.Media>
              <Icon name="mail" />
            </Item.Media>
            <Item.Content>
              <Item.Title>Inbox</Item.Title>
            </Item.Content>
            <Item.Actions>12</Item.Actions>
          </a>
        </Item.Root>
        <Item.Root asChild>
          <a href="#projects">
            <Item.Media>
              <Icon name="folder" />
            </Item.Media>
            <Item.Content>
              <Item.Title>Projects</Item.Title>
            </Item.Content>
          </a>
        </Item.Root>
        <Item.Root asChild>
          <a href="#calendar">
            <Item.Media>
              <Icon name="calendar" />
            </Item.Media>
            <Item.Content>
              <Item.Title>Calendar</Item.Title>
            </Item.Content>
          </a>
        </Item.Root>
      </Item.Group>
      <Item.Group size="sm" variant="solid" gap="0.5" p="2" bg="bg.panel" borderRadius="l3">
        <Item.Root asChild>
          <a href="#inbox" aria-current="page">
            <Item.Media>
              <Icon name="mail" />
            </Item.Media>
            <Item.Content>
              <Item.Title>Inbox</Item.Title>
            </Item.Content>
            <Item.Actions>12</Item.Actions>
          </a>
        </Item.Root>
        <Item.Root asChild>
          <a href="#projects">
            <Item.Media>
              <Icon name="folder" />
            </Item.Media>
            <Item.Content>
              <Item.Title>Projects</Item.Title>
            </Item.Content>
          </a>
        </Item.Root>
        <Item.Root asChild>
          <a href="#calendar">
            <Item.Media>
              <Icon name="calendar" />
            </Item.Media>
            <Item.Content>
              <Item.Title>Calendar</Item.Title>
            </Item.Content>
          </a>
        </Item.Root>
      </Item.Group>
      <Item.Group size="sm" variant="raised" gap="0.5" p="2" bg="bg.muted" borderRadius="l3">
        <Item.Root asChild>
          <a href="#inbox" aria-current="page">
            <Item.Media>
              <Icon name="mail" />
            </Item.Media>
            <Item.Content>
              <Item.Title>Inbox</Item.Title>
            </Item.Content>
            <Item.Actions>12</Item.Actions>
          </a>
        </Item.Root>
        <Item.Root asChild>
          <a href="#projects">
            <Item.Media>
              <Icon name="folder" />
            </Item.Media>
            <Item.Content>
              <Item.Title>Projects</Item.Title>
            </Item.Content>
          </a>
        </Item.Root>
        <Item.Root asChild>
          <a href="#calendar">
            <Item.Media>
              <Icon name="calendar" />
            </Item.Media>
            <Item.Content>
              <Item.Title>Calendar</Item.Title>
            </Item.Content>
          </a>
        </Item.Root>
      </Item.Group>
    </Stack>
  )
}
