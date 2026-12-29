<script lang="ts">
  import { Icon } from "@isbatak/svelte-ui/icon"
  import { Item } from "@isbatak/svelte-ui/item"
  import { Stack } from "@isbatak/svelte-ui/stack"
</script>

<Stack gap="6" maxW="xs">
  <Item.Group size="sm" variant="subtle" gap="0.5" p="2" bg="bg.panel" borderRadius="l3">
    <Item.Root as="a" href="#inbox" aria-current="page">
      <Item.Media>
        <Icon name="mail" />
      </Item.Media>
      <Item.Content>
        <Item.Title>Inbox</Item.Title>
      </Item.Content>
      <Item.Actions>12</Item.Actions>
    </Item.Root>
    <Item.Root as="a" href="#projects">
      <Item.Media>
        <Icon name="folder" />
      </Item.Media>
      <Item.Content>
        <Item.Title>Projects</Item.Title>
      </Item.Content>
    </Item.Root>
    <Item.Root as="a" href="#calendar">
      <Item.Media>
        <Icon name="calendar" />
      </Item.Media>
      <Item.Content>
        <Item.Title>Calendar</Item.Title>
      </Item.Content>
    </Item.Root>
  </Item.Group>
  <Item.Group size="sm" variant="solid" gap="0.5" p="2" bg="bg.panel" borderRadius="l3">
    <Item.Root as="a" href="#inbox" aria-current="page">
      <Item.Media>
        <Icon name="mail" />
      </Item.Media>
      <Item.Content>
        <Item.Title>Inbox</Item.Title>
      </Item.Content>
      <Item.Actions>12</Item.Actions>
    </Item.Root>
    <Item.Root as="a" href="#projects">
      <Item.Media>
        <Icon name="folder" />
      </Item.Media>
      <Item.Content>
        <Item.Title>Projects</Item.Title>
      </Item.Content>
    </Item.Root>
    <Item.Root as="a" href="#calendar">
      <Item.Media>
        <Icon name="calendar" />
      </Item.Media>
      <Item.Content>
        <Item.Title>Calendar</Item.Title>
      </Item.Content>
    </Item.Root>
  </Item.Group>
  <Item.Group size="sm" variant="raised" gap="0.5" p="2" bg="bg.muted" borderRadius="l3">
    <Item.Root as="a" href="#inbox" aria-current="page">
      <Item.Media>
        <Icon name="mail" />
      </Item.Media>
      <Item.Content>
        <Item.Title>Inbox</Item.Title>
      </Item.Content>
      <Item.Actions>12</Item.Actions>
    </Item.Root>
    <Item.Root as="a" href="#projects">
      <Item.Media>
        <Icon name="folder" />
      </Item.Media>
      <Item.Content>
        <Item.Title>Projects</Item.Title>
      </Item.Content>
    </Item.Root>
    <Item.Root as="a" href="#calendar">
      <Item.Media>
        <Icon name="calendar" />
      </Item.Media>
      <Item.Content>
        <Item.Title>Calendar</Item.Title>
      </Item.Content>
    </Item.Root>
  </Item.Group>
</Stack>
