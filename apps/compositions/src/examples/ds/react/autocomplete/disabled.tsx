import { Autocomplete, createListCollection } from "@isbatak/react-ui/autocomplete"
import { Portal } from "@isbatak/react-ui/portal"

const painters = createListCollection({ items: ["Claude Monet", "Edgar Degas", "Berthe Morisot"] })

export function AutocompleteDisabledDemo() {
  return (
    <Autocomplete.Root collection={painters} mode="none" openOnClick disabled defaultValue="Claude Monet" maxW="xs">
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
            <Autocomplete.List>
              <Autocomplete.Item item="Claude Monet">
                <Autocomplete.ItemText>Claude Monet</Autocomplete.ItemText>
              </Autocomplete.Item>
              <Autocomplete.Item item="Edgar Degas">
                <Autocomplete.ItemText>Edgar Degas</Autocomplete.ItemText>
              </Autocomplete.Item>
              <Autocomplete.Item item="Berthe Morisot">
                <Autocomplete.ItemText>Berthe Morisot</Autocomplete.ItemText>
              </Autocomplete.Item>
            </Autocomplete.List>
          </Autocomplete.Content>
        </Autocomplete.Positioner>
      </Portal>
    </Autocomplete.Root>
  )
}
