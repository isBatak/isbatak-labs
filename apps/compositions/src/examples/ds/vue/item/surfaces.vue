<script setup lang="ts">
import { Icon } from "@isbatak/vue-ui/icon"
import { Item } from "@isbatak/vue-ui/item"
import { Stack } from "@isbatak/vue-ui/stack"
</script>

<template>
  <Stack gap="4" maxW="sm" p="4" bg="bg.panel" borderRadius="l3">
    <Item.Root :asChild="true" surface="plain">
      <a href="#plain">
        <Item.Content>
          <Item.Title>Plain</Item.Title>
          <Item.Description>No background until you hover it</Item.Description>
        </Item.Content>
        <Item.Actions>
          <Icon name="chevron-right" />
        </Item.Actions>
      </a>
    </Item.Root>
    <Item.Root :asChild="true" surface="subtle">
      <a href="#subtle">
        <Item.Content>
          <Item.Title>Subtle</Item.Title>
          <Item.Description>A faint background at rest</Item.Description>
        </Item.Content>
        <Item.Actions>
          <Icon name="chevron-right" />
        </Item.Actions>
      </a>
    </Item.Root>
    <Item.Root :asChild="true" surface="outline">
      <a href="#outline">
        <Item.Content>
          <Item.Title>Outline</Item.Title>
          <Item.Description>A border and no background</Item.Description>
        </Item.Content>
        <Item.Actions>
          <Icon name="chevron-right" />
        </Item.Actions>
      </a>
    </Item.Root>
  </Stack>
</template>
