<script setup lang="ts">
import { Icon } from "@isbatak/vue-ui/icon"
import { Item } from "@isbatak/vue-ui/item"
</script>

<template>
  <Item.Root :asChild="true" surface="outline" maxW="sm">
    <a aria-disabled="true" data-disabled="">
      <Item.Media>
        <Icon name="delete" />
      </Item.Media>
      <Item.Content>
        <Item.Title>Delete account</Item.Title>
      </Item.Content>
    </a>
  </Item.Root>
</template>
