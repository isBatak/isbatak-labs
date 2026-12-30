import { Autocomplete, createListCollection, useFilter } from "@isbatak/react-ui/autocomplete"
import { Portal } from "@isbatak/react-ui/portal"
import { useState } from "react"

const painters = ["Claude Monet", "Edgar Degas", "Berthe Morisot", "Paul Cézanne", "Mary Cassatt", "Camille Pissarro"]

export function AutocompleteInlineCompletionDemo() {
  const filters = useFilter({ sensitivity: "base" })
  const [value, setValue] = useState("")
  const collection = createListCollection({ items: painters.filter((painter) => filters.startsWith(painter, value)) })

  return (
    <Autocomplete.Root
      collection={collection}
      mode="both"
      value={value}
      onValueChange={(details) => setValue(details.value)}
      maxW="xs"
    >
      <Autocomplete.Label>Painter</Autocomplete.Label>
      <Autocomplete.Control>
        <Autocomplete.Input placeholder="Type a name" />
        <Autocomplete.IndicatorGroup>
          <Autocomplete.ClearTrigger />
        </Autocomplete.IndicatorGroup>
      </Autocomplete.Control>
      <Portal>
        <Autocomplete.Positioner>
          <Autocomplete.Content>
            <Autocomplete.Empty>No painters found</Autocomplete.Empty>
            <Autocomplete.List>
              {collection.items.map((painter) => (
                <Autocomplete.Item key={painter} item={painter}>
                  <Autocomplete.ItemText>{painter}</Autocomplete.ItemText>
                </Autocomplete.Item>
              ))}
            </Autocomplete.List>
          </Autocomplete.Content>
        </Autocomplete.Positioner>
      </Portal>
    </Autocomplete.Root>
  )
}
