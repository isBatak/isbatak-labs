<script setup lang="ts">
import { Icon } from "@isbatak/vue-ui/icon"
import { Item } from "@isbatak/vue-ui/item"
import { Stack } from "@isbatak/vue-ui/stack"
</script>

<template>
  <Stack gap="4" maxW="sm">
    <Item.Root size="sm" surface="outline">
      <Item.Media>
        <Icon name="mail" />
      </Item.Media>
      <Item.Content>
        <Item.Title>Small</Item.Title>
        <Item.Description>claude.monet@example.com</Item.Description>
      </Item.Content>
      <Item.Actions>
        <Icon name="chevron-right" />
      </Item.Actions>
    </Item.Root>
    <Item.Root size="md" surface="outline">
      <Item.Media>
        <Icon name="mail" />
      </Item.Media>
      <Item.Content>
        <Item.Title>Medium</Item.Title>
        <Item.Description>claude.monet@example.com</Item.Description>
      </Item.Content>
      <Item.Actions>
        <Icon name="chevron-right" />
      </Item.Actions>
    </Item.Root>
    <Item.Root size="lg" surface="outline">
      <Item.Media>
        <Icon name="mail" />
      </Item.Media>
      <Item.Content>
        <Item.Title>Large</Item.Title>
        <Item.Description>claude.monet@example.com</Item.Description>
      </Item.Content>
      <Item.Actions>
        <Icon name="chevron-right" />
      </Item.Actions>
    </Item.Root>
  </Stack>
</template>
