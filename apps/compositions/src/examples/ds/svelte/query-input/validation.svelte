<script lang="ts">
  import { Portal } from "@isbatak/svelte-ui/portal"
  import {
    createListCollection,
    createQueryGrammar,
    type QueryError,
    QueryInput,
    type QuerySuggestion,
  } from "@isbatak/svelte-ui/query-input"
  import { Stack } from "@isbatak/svelte-ui/stack"
  import { Text } from "@isbatak/svelte-ui/text"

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

  let suggestions = $state<QuerySuggestion[]>([])
  let value = $state("is:done author:monet")
  const collection = $derived(createListCollection({ items: suggestions, groupBy: (item) => item.type }))
  const errors = $derived(grammar.validate(value))
</script>

<Stack gap="2" w="full" maxW="sm">
  <QueryInput.Root
    {collection}
    tokenize={grammar.tokenize}
    applySuggestion={grammar.applySuggestion}
    placeholder="is:open author:monet"
    onSuggestionRequest={(context) => (suggestions = grammar.getSuggestions(context))}
    invalid={errors.length > 0}
    bind:value
  >
    <QueryInput.Label>Issues</QueryInput.Label>
    <QueryInput.Control>
      <QueryInput.Highlight />
      <QueryInput.Input />
      <QueryInput.ClearTrigger />
    </QueryInput.Control>
    <Portal>
      <QueryInput.Positioner>
        <QueryInput.Content>
          <QueryInput.List>
            {#each collection.group() as [type, group] (type)}
              <QueryInput.ItemGroup>
                <QueryInput.ItemGroupLabel>{groupLabels[type]}</QueryInput.ItemGroupLabel>
                {#each group as item (item.value)}
                  <QueryInput.Item {item}>
                    <QueryInput.ItemText>{item.label}</QueryInput.ItemText>
                    <QueryInput.ItemDescription>{item.description}</QueryInput.ItemDescription>
                  </QueryInput.Item>
                {/each}
              </QueryInput.ItemGroup>
            {/each}
          </QueryInput.List>
        </QueryInput.Content>
      </QueryInput.Positioner>
    </Portal>
  </QueryInput.Root>
  {#each errors as error (error.start)}
    <Text textStyle="sm" color="fg.error">{describe(error)}</Text>
  {/each}
</Stack>
