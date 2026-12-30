<script lang="ts">
  import { Portal } from "@isbatak/svelte-ui/portal"
  import {
    createListCollection,
    createQueryGrammar,
    QueryInput,
    type QuerySuggestion,
  } from "@isbatak/svelte-ui/query-input"
  import { Stack } from "@isbatak/svelte-ui/stack"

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

  let suggestions = $state<QuerySuggestion[]>([])
  const collection = $derived(createListCollection({ items: suggestions, groupBy: (item) => item.type }))
</script>

<Stack gap="4" w="full" maxW="sm">
  <QueryInput.Root
    {collection}
    tokenize={grammar.tokenize}
    applySuggestion={grammar.applySuggestion}
    placeholder="is:open author:monet"
    onSuggestionRequest={(context) => (suggestions = grammar.getSuggestions(context))}
    size="xs"
  >
    <QueryInput.Label>size xs</QueryInput.Label>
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
  <QueryInput.Root
    {collection}
    tokenize={grammar.tokenize}
    applySuggestion={grammar.applySuggestion}
    placeholder="is:open author:monet"
    onSuggestionRequest={(context) => (suggestions = grammar.getSuggestions(context))}
    size="sm"
  >
    <QueryInput.Label>size sm</QueryInput.Label>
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
  <QueryInput.Root
    {collection}
    tokenize={grammar.tokenize}
    applySuggestion={grammar.applySuggestion}
    placeholder="is:open author:monet"
    onSuggestionRequest={(context) => (suggestions = grammar.getSuggestions(context))}
    size="md"
  >
    <QueryInput.Label>size md</QueryInput.Label>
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
  <QueryInput.Root
    {collection}
    tokenize={grammar.tokenize}
    applySuggestion={grammar.applySuggestion}
    placeholder="is:open author:monet"
    onSuggestionRequest={(context) => (suggestions = grammar.getSuggestions(context))}
    size="lg"
  >
    <QueryInput.Label>size lg</QueryInput.Label>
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
</Stack>
