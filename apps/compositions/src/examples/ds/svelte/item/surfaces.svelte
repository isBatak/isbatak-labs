<script lang="ts">
  import { Icon } from "@isbatak/svelte-ui/icon"
  import { Item } from "@isbatak/svelte-ui/item"
  import { Stack } from "@isbatak/svelte-ui/stack"
</script>

<Stack gap="4" maxW="sm" p="4" bg="bg.panel" borderRadius="l3">
  <Item.Root as="a" href="#plain" surface="plain">
    <Item.Content>
      <Item.Title>Plain</Item.Title>
      <Item.Description>No background until you hover it</Item.Description>
    </Item.Content>
    <Item.Actions>
      <Icon name="chevron-right" />
    </Item.Actions>
  </Item.Root>
  <Item.Root as="a" href="#subtle" surface="subtle">
    <Item.Content>
      <Item.Title>Subtle</Item.Title>
      <Item.Description>A faint background at rest</Item.Description>
    </Item.Content>
    <Item.Actions>
      <Icon name="chevron-right" />
    </Item.Actions>
  </Item.Root>
  <Item.Root as="a" href="#outline" surface="outline">
    <Item.Content>
      <Item.Title>Outline</Item.Title>
      <Item.Description>A border and no background</Item.Description>
    </Item.Content>
    <Item.Actions>
      <Icon name="chevron-right" />
    </Item.Actions>
  </Item.Root>
</Stack>
