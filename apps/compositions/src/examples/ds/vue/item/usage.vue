<script setup lang="ts">
import { Icon } from "@isbatak/vue-ui/icon"
import { Item } from "@isbatak/vue-ui/item"
</script>

<template>
  <Item.Root :asChild="true" maxW="sm">
    <a href="#notifications">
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
    </a>
  </Item.Root>
</template>
