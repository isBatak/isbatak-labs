<script setup lang="ts">
import {
  createListCollection,
  createQueryGrammar,
  type QueryError,
  QueryInput,
  type QuerySuggestion,
  type QuerySuggestionContext,
} from "@isbatak/vue-ui/query-input"
import { Stack } from "@isbatak/vue-ui/stack"
import { Text } from "@isbatak/vue-ui/text"
import { computed, ref } from "vue"

const grammar = createQueryGrammar({
  filters: {
    is: { type: "enum", description: "Status", values: ["open", "closed"] },
    author: { description: "Who wrote it", values: ["monet", "morisot", "degas"] },
    comments: { type: "number", description: "Number of comments" },
  },
})

const groupLabels: Record<string, string> = {
  key: "Filters",
  operator: "Operators",
  value: "Values",
  logical: "Combine",
}

function describe(error: QueryError) {
  if (error.code === "unknown-key") return `There is no "${error.key}" filter`
  if (error.code === "missing-value") return `"${error.key}" needs a value`
  if (error.expected) return `"${error.key}" has to be ${error.expected.join(" or ")}`
  return `"${error.value}" does not work for "${error.key}"`
}

const suggestions = ref<QuerySuggestion[]>([])
const value = ref("is:done author:monet")
const collection = computed(() => createListCollection({ items: suggestions.value, groupBy: (item) => item.type }))
const errors = computed(() => grammar.validate(value.value))
</script>

<template>
  <Stack gap="2" w="full" maxW="sm">
    <QueryInput.Root
      :collection="collection"
      :tokenize="grammar.tokenize"
      :applySuggestion="grammar.applySuggestion"
      placeholder="is:open author:monet"
      @suggestion-request="(context: QuerySuggestionContext) => (suggestions = grammar.getSuggestions(context))"
      :invalid="errors.length > 0"
      v-model="value"
    >
      <QueryInput.Label>Issues</QueryInput.Label>
      <QueryInput.Control>
        <QueryInput.Highlight />
        <QueryInput.Input />
        <QueryInput.ClearTrigger />
      </QueryInput.Control>
      <Teleport to="body">
        <QueryInput.Positioner>
          <QueryInput.Content>
            <QueryInput.List>
              <QueryInput.ItemGroup v-for="[type, group] in collection.group()" :key="type">
                <QueryInput.ItemGroupLabel>{{ groupLabels[type] }}</QueryInput.ItemGroupLabel>
                <QueryInput.Item v-for="item in group" :key="item.value" :item="item">
                  <QueryInput.ItemText>{{ item.label }}</QueryInput.ItemText>
                  <QueryInput.ItemDescription>{{ item.description }}</QueryInput.ItemDescription>
                </QueryInput.Item>
              </QueryInput.ItemGroup>
            </QueryInput.List>
          </QueryInput.Content>
        </QueryInput.Positioner>
      </Teleport>
    </QueryInput.Root>
    <Text v-for="error in errors" :key="error.start" textStyle="sm" color="fg.error">{{ describe(error) }}</Text>
  </Stack>
</template>
