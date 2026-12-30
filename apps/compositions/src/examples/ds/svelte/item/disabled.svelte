<script lang="ts">
  import { Icon } from "@isbatak/svelte-ui/icon"
  import { Item } from "@isbatak/svelte-ui/item"
</script>

<Item.Root as="a" aria-disabled="true" data-disabled="" surface="outline" maxW="sm">
  <Item.Media>
    <Icon name="delete" />
  </Item.Media>
  <Item.Content>
    <Item.Title>Delete account</Item.Title>
  </Item.Content>
</Item.Root>
