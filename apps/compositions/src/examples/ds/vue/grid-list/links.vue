<script setup lang="ts">
import { createListCollection, GridList } from "@isbatak/vue-ui/grid-list"
import { Icon } from "@isbatak/vue-ui/icon"

const pages = createListCollection({ items: ["Overview", "Changelog", "Support"] })
</script>

<template>
  <GridList.Root :collection="pages" selectionMode="none" maxW="sm">
    <GridList.Label>Pages</GridList.Label>
    <GridList.Content>
      <GridList.Item item="Overview" href="#overview" :asChild="true"
        ><a href="#overview">
          <GridList.Cell>
            <GridList.ItemText>Overview</GridList.ItemText>
            <Icon name="chevron-right" />
          </GridList.Cell> </a
      ></GridList.Item>
      <GridList.Item item="Changelog" href="#changelog" :asChild="true"
        ><a href="#changelog">
          <GridList.Cell>
            <GridList.ItemText>Changelog</GridList.ItemText>
            <Icon name="chevron-right" />
          </GridList.Cell> </a
      ></GridList.Item>
      <GridList.Item item="Support" href="#support" :asChild="true"
        ><a href="#support">
          <GridList.Cell>
            <GridList.ItemText>Support</GridList.ItemText>
            <Icon name="chevron-right" />
          </GridList.Cell> </a
      ></GridList.Item>
    </GridList.Content>
  </GridList.Root>
</template>
