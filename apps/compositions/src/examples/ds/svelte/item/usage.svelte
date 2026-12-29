<script lang="ts">
  import { Icon } from "@isbatak/svelte-ui/icon"
  import { Item } from "@isbatak/svelte-ui/item"
</script>

<Item.Root as="a" href="#notifications" maxW="sm">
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
</Item.Root>
