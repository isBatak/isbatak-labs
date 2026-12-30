<script setup lang="ts">
import {
  createListCollection,
  createQueryGrammar,
  QueryInput,
  type QuerySuggestion,
  type QuerySuggestionContext,
} from "@isbatak/vue-ui/query-input"
import { Stack } from "@isbatak/vue-ui/stack"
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

const suggestions = ref<QuerySuggestion[]>([])
const collection = computed(() => createListCollection({ items: suggestions.value, groupBy: (item) => item.type }))
</script>

<template>
  <Stack gap="4" w="full" maxW="sm">
    <QueryInput.Root
      :collection="collection"
      :tokenize="grammar.tokenize"
      :applySuggestion="grammar.applySuggestion"
      placeholder="is:open author:monet"
      @suggestion-request="(context: QuerySuggestionContext) => (suggestions = grammar.getSuggestions(context))"
      variant="outline"
    >
      <QueryInput.Label>variant outline</QueryInput.Label>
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
    <QueryInput.Root
      :collection="collection"
      :tokenize="grammar.tokenize"
      :applySuggestion="grammar.applySuggestion"
      placeholder="is:open author:monet"
      @suggestion-request="(context: QuerySuggestionContext) => (suggestions = grammar.getSuggestions(context))"
      variant="subtle"
    >
      <QueryInput.Label>variant subtle</QueryInput.Label>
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
    <QueryInput.Root
      :collection="collection"
      :tokenize="grammar.tokenize"
      :applySuggestion="grammar.applySuggestion"
      placeholder="is:open author:monet"
      @suggestion-request="(context: QuerySuggestionContext) => (suggestions = grammar.getSuggestions(context))"
      variant="plain"
    >
      <QueryInput.Label>variant plain</QueryInput.Label>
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
    <QueryInput.Root
      :collection="collection"
      :tokenize="grammar.tokenize"
      :applySuggestion="grammar.applySuggestion"
      placeholder="is:open author:monet"
      @suggestion-request="(context: QuerySuggestionContext) => (suggestions = grammar.getSuggestions(context))"
      variant="flushed"
    >
      <QueryInput.Label>variant flushed</QueryInput.Label>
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
  </Stack>
</template>
