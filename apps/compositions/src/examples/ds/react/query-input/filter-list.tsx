import { Item } from "@isbatak/react-ui/item"
import { Portal } from "@isbatak/react-ui/portal"
import {
  createListCollection,
  createQueryGrammar,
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

export function QueryInputFilterListDemo() {
  const [suggestions, setSuggestions] = useState<QuerySuggestion[]>([])
  const [value, setValue] = useState("is:open ")
  const collection = createListCollection({ items: suggestions, groupBy: (item) => item.type })
  const results = findIssues(value)

  return (
    <Stack gap="3" w="full" maxW="sm">
      <QueryInput.Root
        collection={collection}
        tokenize={grammar.tokenize}
        applySuggestion={grammar.applySuggestion}
        placeholder="is:open author:monet"
        onSuggestionRequest={(context) => setSuggestions(grammar.getSuggestions(context))}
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
      {results.map((issue) => (
        <Item.Root key={issue.id} size="sm">
          <Item.Content>
            <Item.Title>{issue.title}</Item.Title>
            <Item.Description>
              {issue.author}, {issue.comments} comments
            </Item.Description>
          </Item.Content>
        </Item.Root>
      ))}
      {results.length === 0 && (
        <Text textStyle="sm" color="fg.muted">
          No issues match
        </Text>
      )}
    </Stack>
  )
}
