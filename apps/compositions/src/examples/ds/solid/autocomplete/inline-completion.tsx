import { Autocomplete, createListCollection, useFilter } from "@isbatak/solid-ui/autocomplete"
import { Portal } from "@solidjs/web"
import { createSignal, For } from "solid-js"

const painters = ["Claude Monet", "Edgar Degas", "Berthe Morisot", "Paul Cézanne", "Mary Cassatt", "Camille Pissarro"]

export function AutocompleteInlineCompletionDemo() {
  const filters = useFilter({ sensitivity: "base" })
  const [value, setValue] = createSignal("")
  const collection = () =>
    createListCollection({ items: painters.filter((painter) => filters.startsWith(painter, value())) })

  return (
    <Autocomplete.Root
      collection={collection()}
      mode="both"
      value={value()}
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
              <For each={collection().items}>
                {(painter) => (
                  <Autocomplete.Item item={painter}>
                    <Autocomplete.ItemText>{painter}</Autocomplete.ItemText>
                  </Autocomplete.Item>
                )}
              </For>
            </Autocomplete.List>
          </Autocomplete.Content>
        </Autocomplete.Positioner>
      </Portal>
    </Autocomplete.Root>
  )
}
