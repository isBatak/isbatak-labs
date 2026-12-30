<script setup lang="ts">
import { Icon } from "@isbatak/vue-ui/icon"
import { Toolbar } from "@isbatak/vue-ui/toolbar"
</script>

<template>
  <Toolbar.Root aria-label="Search">
    <Toolbar.Item value="filter" aria-label="Filter">
      <Icon name="filter" />
    </Toolbar.Item>
    <Toolbar.Input value="find" placeholder="Find" aria-label="Find" w="40" />
    <Toolbar.Item value="previous" aria-label="Previous match">
      <Icon name="arrow-up" />
    </Toolbar.Item>
    <Toolbar.Item value="next" aria-label="Next match">
      <Icon name="arrow-down" />
    </Toolbar.Item>
  </Toolbar.Root>
</template>
