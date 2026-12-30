import { Autocomplete, createListCollection, useFilter } from "@isbatak/solid-ui/autocomplete"
import { Portal } from "@solidjs/web"
import { createSignal, For } from "solid-js"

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
  const [value, setValue] = createSignal("")
  const collection = () =>
    createListCollection({
      items: painters.filter((painter) => filters.contains(painter.label, value())),
      groupBy: (painter) => painter.movement,
    })

  return (
    <Autocomplete.Root
      collection={collection()}
      value={value()}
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
              <For each={collection().group()}>
                {([movement, group]) => (
                  <Autocomplete.ItemGroup>
                    <Autocomplete.ItemGroupLabel>{movement}</Autocomplete.ItemGroupLabel>
                    <For each={group}>
                      {(painter) => (
                        <Autocomplete.Item item={painter}>
                          <Autocomplete.ItemText>{painter.label}</Autocomplete.ItemText>
                        </Autocomplete.Item>
                      )}
                    </For>
                  </Autocomplete.ItemGroup>
                )}
              </For>
            </Autocomplete.List>
          </Autocomplete.Content>
        </Autocomplete.Positioner>
      </Portal>
    </Autocomplete.Root>
  )
}
