<script setup lang="ts">
import { Icon } from "@isbatak/vue-ui/icon"
import { Menu } from "@isbatak/vue-ui/menu"
import { Toolbar } from "@isbatak/vue-ui/toolbar"
</script>

<template>
  <Toolbar.Root aria-label="Editor">
    <Toolbar.Item value="copy" aria-label="Copy">
      <Icon name="copy" />
    </Toolbar.Item>
    <Toolbar.Item value="download" aria-label="Download">
      <Icon name="download" />
    </Toolbar.Item>
    <Toolbar.Separator />
    <Menu.Root>
      <Menu.Trigger :asChild="true"
        ><Toolbar.Item value="share">Share<Icon name="chevron-down" /></Toolbar.Item
      ></Menu.Trigger>
      <Teleport to="body">
        <Menu.Positioner>
          <Menu.Content>
            <Menu.Item value="email">Email</Menu.Item>
            <Menu.Item value="link">Copy link</Menu.Item>
          </Menu.Content>
        </Menu.Positioner>
      </Teleport>
    </Menu.Root>
  </Toolbar.Root>
</template>
