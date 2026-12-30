import { Autocomplete, createListCollection } from "@isbatak/react-ui/autocomplete"
import { Portal } from "@isbatak/react-ui/portal"
import { Stack } from "@isbatak/react-ui/stack"

const painters = createListCollection({ items: ["Claude Monet", "Edgar Degas", "Berthe Morisot"] })

export function AutocompleteVariantsDemo() {
  return (
    <Stack gap="4" w="full" maxW="xs">
      <Autocomplete.Root collection={painters} mode="none" openOnClick variant="outline">
        <Autocomplete.Label>variant outline</Autocomplete.Label>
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
      <Autocomplete.Root collection={painters} mode="none" openOnClick variant="subtle">
        <Autocomplete.Label>variant subtle</Autocomplete.Label>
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
      <Autocomplete.Root collection={painters} mode="none" openOnClick variant="plain">
        <Autocomplete.Label>variant plain</Autocomplete.Label>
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
      <Autocomplete.Root collection={painters} mode="none" openOnClick variant="flushed">
        <Autocomplete.Label>variant flushed</Autocomplete.Label>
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
    </Stack>
  )
}
