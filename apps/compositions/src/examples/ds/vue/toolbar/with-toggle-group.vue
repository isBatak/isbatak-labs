<script setup lang="ts">
import { Icon } from "@isbatak/vue-ui/icon"
import { ToggleGroup } from "@isbatak/vue-ui/toggle-group"
import { Toolbar } from "@isbatak/vue-ui/toolbar"
</script>

<template>
  <Toolbar.Root aria-label="Formatting">
    <Toolbar.Context v-slot="toolbar">
      <ToggleGroup.Root
        :multiple="true"
        :defaultValue="['bold']"
        :toolbar="toolbar"
        aria-label="Text style"
        :unstyled="true"
        display="flex"
        gap="1"
      >
        <Toolbar.Item value="bold" :asChild="true"
          ><ToggleGroup.Item value="bold" aria-label="Bold" :unstyled="true"> <Icon name="bold" /> </ToggleGroup.Item
        ></Toolbar.Item>
        <Toolbar.Item value="italic" :asChild="true"
          ><ToggleGroup.Item value="italic" aria-label="Italic" :unstyled="true">
            <Icon name="italic" /> </ToggleGroup.Item
        ></Toolbar.Item>
        <Toolbar.Item value="underline" :asChild="true"
          ><ToggleGroup.Item value="underline" aria-label="Underline" :unstyled="true">
            <Icon name="underline" /> </ToggleGroup.Item
        ></Toolbar.Item>
      </ToggleGroup.Root>
    </Toolbar.Context>
    <Toolbar.Separator />
    <Toolbar.Item value="link" aria-label="Add link">
      <Icon name="link" />
    </Toolbar.Item>
  </Toolbar.Root>
</template>
