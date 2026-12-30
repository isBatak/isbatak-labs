import { Portal } from "@isbatak/react-ui/portal"
import {
  createListCollection,
  createQueryGrammar,
  QueryInput,
  type QuerySuggestion,
} from "@isbatak/react-ui/query-input"
import { Stack } from "@isbatak/react-ui/stack"
import { useState } from "react"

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

export function QueryInputVariantsDemo() {
  const [suggestions, setSuggestions] = useState<QuerySuggestion[]>([])
  const collection = createListCollection({ items: suggestions, groupBy: (item) => item.type })

  return (
    <Stack gap="4" w="full" maxW="sm">
      <QueryInput.Root
        collection={collection}
        tokenize={grammar.tokenize}
        applySuggestion={grammar.applySuggestion}
        placeholder="is:open author:monet"
        onSuggestionRequest={(context) => setSuggestions(grammar.getSuggestions(context))}
        variant="outline"
      >
        <QueryInput.Label>variant outline</QueryInput.Label>
        <QueryInput.Control>
          <QueryInput.Highlight />
          <QueryInput.Input />
          <QueryInput.ClearTrigger />
        </QueryInput.Control>
        <Portal>
          <QueryInput.Positioner>
            <QueryInput.Content>
              <QueryInput.List>
                {collection.group().map(([type, group]) => (
                  <QueryInput.ItemGroup key={type}>
                    <QueryInput.ItemGroupLabel>{groupLabels[type]}</QueryInput.ItemGroupLabel>
                    {group.map((item) => (
                      <QueryInput.Item key={item.value} item={item}>
                        <QueryInput.ItemText>{item.label}</QueryInput.ItemText>
                        <QueryInput.ItemDescription>{item.description}</QueryInput.ItemDescription>
                      </QueryInput.Item>
                    ))}
                  </QueryInput.ItemGroup>
                ))}
              </QueryInput.List>
            </QueryInput.Content>
          </QueryInput.Positioner>
        </Portal>
      </QueryInput.Root>
      <QueryInput.Root
        collection={collection}
        tokenize={grammar.tokenize}
        applySuggestion={grammar.applySuggestion}
        placeholder="is:open author:monet"
        onSuggestionRequest={(context) => setSuggestions(grammar.getSuggestions(context))}
        variant="subtle"
      >
        <QueryInput.Label>variant subtle</QueryInput.Label>
        <QueryInput.Control>
          <QueryInput.Highlight />
          <QueryInput.Input />
          <QueryInput.ClearTrigger />
        </QueryInput.Control>
        <Portal>
          <QueryInput.Positioner>
            <QueryInput.Content>
              <QueryInput.List>
                {collection.group().map(([type, group]) => (
                  <QueryInput.ItemGroup key={type}>
                    <QueryInput.ItemGroupLabel>{groupLabels[type]}</QueryInput.ItemGroupLabel>
                    {group.map((item) => (
                      <QueryInput.Item key={item.value} item={item}>
                        <QueryInput.ItemText>{item.label}</QueryInput.ItemText>
                        <QueryInput.ItemDescription>{item.description}</QueryInput.ItemDescription>
                      </QueryInput.Item>
                    ))}
                  </QueryInput.ItemGroup>
                ))}
              </QueryInput.List>
            </QueryInput.Content>
          </QueryInput.Positioner>
        </Portal>
      </QueryInput.Root>
      <QueryInput.Root
        collection={collection}
        tokenize={grammar.tokenize}
        applySuggestion={grammar.applySuggestion}
        placeholder="is:open author:monet"
        onSuggestionRequest={(context) => setSuggestions(grammar.getSuggestions(context))}
        variant="plain"
      >
        <QueryInput.Label>variant plain</QueryInput.Label>
        <QueryInput.Control>
          <QueryInput.Highlight />
          <QueryInput.Input />
          <QueryInput.ClearTrigger />
        </QueryInput.Control>
        <Portal>
          <QueryInput.Positioner>
            <QueryInput.Content>
              <QueryInput.List>
                {collection.group().map(([type, group]) => (
                  <QueryInput.ItemGroup key={type}>
                    <QueryInput.ItemGroupLabel>{groupLabels[type]}</QueryInput.ItemGroupLabel>
                    {group.map((item) => (
                      <QueryInput.Item key={item.value} item={item}>
                        <QueryInput.ItemText>{item.label}</QueryInput.ItemText>
                        <QueryInput.ItemDescription>{item.description}</QueryInput.ItemDescription>
                      </QueryInput.Item>
                    ))}
                  </QueryInput.ItemGroup>
                ))}
              </QueryInput.List>
            </QueryInput.Content>
          </QueryInput.Positioner>
        </Portal>
      </QueryInput.Root>
      <QueryInput.Root
        collection={collection}
        tokenize={grammar.tokenize}
        applySuggestion={grammar.applySuggestion}
        placeholder="is:open author:monet"
        onSuggestionRequest={(context) => setSuggestions(grammar.getSuggestions(context))}
        variant="flushed"
      >
        <QueryInput.Label>variant flushed</QueryInput.Label>
        <QueryInput.Control>
          <QueryInput.Highlight />
          <QueryInput.Input />
          <QueryInput.ClearTrigger />
        </QueryInput.Control>
        <Portal>
          <QueryInput.Positioner>
            <QueryInput.Content>
              <QueryInput.List>
                {collection.group().map(([type, group]) => (
                  <QueryInput.ItemGroup key={type}>
                    <QueryInput.ItemGroupLabel>{groupLabels[type]}</QueryInput.ItemGroupLabel>
                    {group.map((item) => (
                      <QueryInput.Item key={item.value} item={item}>
                        <QueryInput.ItemText>{item.label}</QueryInput.ItemText>
                        <QueryInput.ItemDescription>{item.description}</QueryInput.ItemDescription>
                      </QueryInput.Item>
                    ))}
                  </QueryInput.ItemGroup>
                ))}
              </QueryInput.List>
            </QueryInput.Content>
          </QueryInput.Positioner>
        </Portal>
      </QueryInput.Root>
    </Stack>
  )
}
