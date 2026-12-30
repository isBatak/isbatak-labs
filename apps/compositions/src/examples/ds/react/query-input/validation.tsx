import { Portal } from "@isbatak/react-ui/portal"
import {
  createListCollection,
  createQueryGrammar,
  type QueryError,
  QueryInput,
  type QuerySuggestion,
} from "@isbatak/react-ui/query-input"
import { Stack } from "@isbatak/react-ui/stack"
import { Text } from "@isbatak/react-ui/text"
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

function describe(error: QueryError) {
  if (error.code === "unknown-key") return `There is no "${error.key}" filter`
  if (error.code === "missing-value") return `"${error.key}" needs a value`
  if (error.expected) return `"${error.key}" has to be ${error.expected.join(" or ")}`
  return `"${error.value}" does not work for "${error.key}"`
}

export function QueryInputValidationDemo() {
  const [suggestions, setSuggestions] = useState<QuerySuggestion[]>([])
  const [value, setValue] = useState("is:done author:monet")
  const collection = createListCollection({ items: suggestions, groupBy: (item) => item.type })
  const errors = grammar.validate(value)

  return (
    <Stack gap="2" w="full" maxW="sm">
      <QueryInput.Root
        collection={collection}
        tokenize={grammar.tokenize}
        applySuggestion={grammar.applySuggestion}
        placeholder="is:open author:monet"
        onSuggestionRequest={(context) => setSuggestions(grammar.getSuggestions(context))}
        invalid={errors.length > 0}
        value={value}
        onValueChange={(details) => setValue(details.value)}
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
      {errors.map((error) => (
        <Text key={error.start} textStyle="sm" color="fg.error">
          {describe(error)}
        </Text>
      ))}
    </Stack>
  )
}
