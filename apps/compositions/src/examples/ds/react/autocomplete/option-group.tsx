import { Autocomplete, createListCollection, useFilter } from "@isbatak/react-ui/autocomplete"
import { Portal } from "@isbatak/react-ui/portal"
import { useState } from "react"

const painters = [
  { label: "Claude Monet", value: "monet", movement: "Impressionism" },
  { label: "Berthe Morisot", value: "morisot", movement: "Impressionism" },
  { label: "Paul Cézanne", value: "cezanne", movement: "Post-Impressionism" },
  { label: "Paul Gauguin", value: "gauguin", movement: "Post-Impressionism" },
  { label: "Johannes Vermeer", value: "vermeer", movement: "Dutch Golden Age" },
  { label: "Judith Leyster", value: "leyster", movement: "Dutch Golden Age" },
]

export function AutocompleteOptionGroupDemo() {
  const filters = useFilter({ sensitivity: "base" })
  const [value, setValue] = useState("")
  const collection = createListCollection({
    items: painters.filter((painter) => filters.contains(painter.label, value)),
    groupBy: (painter) => painter.movement,
  })

  return (
    <Autocomplete.Root
      collection={collection}
      value={value}
      onValueChange={(details) => setValue(details.value)}
      maxW="xs"
    >
      <Autocomplete.Label>Painter</Autocomplete.Label>
      <Autocomplete.Control>
        <Autocomplete.Input placeholder="Type a name" />
        <Autocomplete.IndicatorGroup>
          <Autocomplete.ClearTrigger />
          <Autocomplete.Trigger />
        </Autocomplete.IndicatorGroup>
      </Autocomplete.Control>
      <Portal>
        <Autocomplete.Positioner>
          <Autocomplete.Content>
            <Autocomplete.Empty>No painters found</Autocomplete.Empty>
            <Autocomplete.List>
              {collection.group().map(([movement, group]) => (
                <Autocomplete.ItemGroup key={movement}>
                  <Autocomplete.ItemGroupLabel>{movement}</Autocomplete.ItemGroupLabel>
                  {group.map((painter) => (
                    <Autocomplete.Item key={painter.value} item={painter}>
                      <Autocomplete.ItemText>{painter.label}</Autocomplete.ItemText>
                    </Autocomplete.Item>
                  ))}
                </Autocomplete.ItemGroup>
              ))}
            </Autocomplete.List>
          </Autocomplete.Content>
        </Autocomplete.Positioner>
      </Portal>
    </Autocomplete.Root>
  )
}
