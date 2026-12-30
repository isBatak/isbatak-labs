<script setup lang="ts">
import { createListCollection, GridList } from "@isbatak/vue-ui/grid-list"
import { Stack } from "@isbatak/vue-ui/stack"
import { Text } from "@isbatak/vue-ui/text"
import { ref } from "vue"

const files = createListCollection({ items: ["Q3 report.pdf", "Budget.xlsx", "Cover art.png"] })

const value = ref(["Q3 report.pdf"])
</script>

<template>
  <Stack gap="3" w="full" maxW="sm">
    <GridList.Root :collection="files" selectionMode="extended" v-model="value">
      <GridList.Label>Files</GridList.Label>
      <GridList.Content>
        <GridList.Item item="Q3 report.pdf">
          <GridList.Cell>
            <GridList.ItemCheckbox />
            <GridList.ItemText>Q3 report.pdf</GridList.ItemText>
          </GridList.Cell>
        </GridList.Item>
        <GridList.Item item="Budget.xlsx">
          <GridList.Cell>
            <GridList.ItemCheckbox />
            <GridList.ItemText>Budget.xlsx</GridList.ItemText>
          </GridList.Cell>
        </GridList.Item>
        <GridList.Item item="Cover art.png">
          <GridList.Cell>
            <GridList.ItemCheckbox />
            <GridList.ItemText>Cover art.png</GridList.ItemText>
          </GridList.Cell>
        </GridList.Item>
      </GridList.Content>
    </GridList.Root>
    <Text textStyle="sm" color="fg.muted">Selected: {{ value.length > 0 ? value.join(", ") : "none" }}</Text>
  </Stack>
</template>
