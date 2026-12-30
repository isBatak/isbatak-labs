<script setup lang="ts">
import { Item } from "@isbatak/vue-ui/item"
import {
  createListCollection,
  createQueryGrammar,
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

const issues = [
  { id: 1, title: "Frame is loose", status: "open", author: "monet", comments: 5 },
  { id: 2, title: "Varnish turned yellow", status: "closed", author: "degas", comments: 2 },
  { id: 3, title: "Label has the wrong year", status: "open", author: "morisot", comments: 0 },
  { id: 4, title: "Crack in the lower corner", status: "open", author: "degas", comments: 8 },
]

const compare = {
  "=": (count: number, value: number) => count === value,
  ">": (count: number, value: number) => count > value,
  ">=": (count: number, value: number) => count >= value,
  "<": (count: number, value: number) => count < value,
  "<=": (count: number, value: number) => count <= value,
  "..": (count: number, from: number, to = from) => count >= from && count <= to,
}

function findIssues(query: string) {
  const { filters, terms } = grammar.parse(query)
  return issues.filter(
    (issue) =>
      terms.every((term) => issue.title.toLowerCase().includes(term.toLowerCase())) &&
      filters.every(({ key, operator, value, values, negated }) => {
        const [from = 0, to] = values.map(Number)
        const matches =
          key === "comments"
            ? compare[operator](issue.comments, from, to)
            : value === (key === "is" ? issue.status : issue.author)
        return matches !== negated
      }),
  )
}

const suggestions = ref<QuerySuggestion[]>([])
const value = ref("is:open ")
const collection = computed(() => createListCollection({ items: suggestions.value, groupBy: (item) => item.type }))
const results = computed(() => findIssues(value.value))
</script>

<template>
  <Stack gap="3" w="full" maxW="sm">
    <QueryInput.Root
      :collection="collection"
      :tokenize="grammar.tokenize"
      :applySuggestion="grammar.applySuggestion"
      placeholder="is:open author:monet"
      @suggestion-request="(context: QuerySuggestionContext) => (suggestions = grammar.getSuggestions(context))"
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
    <Item.Root v-for="issue in results" :key="issue.id" size="sm">
      <Item.Content>
        <Item.Title>{{ issue.title }}</Item.Title>
        <Item.Description>{{ issue.author }}, {{ issue.comments }} comments</Item.Description>
      </Item.Content>
    </Item.Root>
    <Text v-if="results.length === 0" textStyle="sm" color="fg.muted">No issues match</Text>
  </Stack>
</template>
