<script setup lang="ts">
import { IconButton } from "@isbatak/vue-ui/button"
import { createListCollection, GridList, type GridListActionDetails } from "@isbatak/vue-ui/grid-list"
import { Icon } from "@isbatak/vue-ui/icon"
import { Stack } from "@isbatak/vue-ui/stack"
import { Text } from "@isbatak/vue-ui/text"
import { computed, ref } from "vue"

const files = ref(["Q3 report.pdf", "Budget.xlsx", "Cover art.png"])
const opened = ref("")
const collection = computed(() => createListCollection({ items: files.value }))
</script>

<template>
  <Stack gap="3" w="full" maxW="sm">
    <GridList.Root
      :collection="collection"
      selectionMode="none"
      @action="(details: GridListActionDetails) => (opened = details.value)"
    >
      <GridList.Label>Files</GridList.Label>
      <GridList.Content>
        <GridList.Item v-for="file in files" :key="file" :item="file">
          <GridList.Cell>
            <GridList.ItemText>{{ file }}</GridList.ItemText>
            <IconButton size="xs" variant="ghost" :aria-label="`Download ${file}`">
              <Icon name="download" />
            </IconButton>
            <IconButton
              size="xs"
              variant="ghost"
              :aria-label="`Delete ${file}`"
              @click="files = files.filter((name) => name !== file)"
            >
              <Icon name="delete" />
            </IconButton>
          </GridList.Cell>
        </GridList.Item>
        <GridList.Empty>No files left</GridList.Empty>
      </GridList.Content>
    </GridList.Root>
    <Text textStyle="sm" color="fg.muted">Opened: {{ opened || "none" }}</Text>
  </Stack>
</template>
