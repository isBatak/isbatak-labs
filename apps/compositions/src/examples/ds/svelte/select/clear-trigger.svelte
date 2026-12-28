<script lang="ts">
  import { Portal } from "@isbatak/svelte-ui/portal"
  import { createListCollection, Select } from "@isbatak/svelte-ui/select"
  import { css } from "styled-system/css"

  const frameworks = createListCollection({ items: ["React", "Vue", "Solid", "Svelte", "Angular"] })
</script>

<Select.Root collection={frameworks} defaultValue={["React"]} class={css({ maxW: "xs" })}>
  <Select.HiddenSelect />
  <Select.Label>Framework</Select.Label>
  <Select.Control>
    <Select.Trigger>
      <Select.ValueText placeholder="Select framework" />
    </Select.Trigger>
    <Select.IndicatorGroup>
      <Select.ClearTrigger />
      <Select.Indicator />
    </Select.IndicatorGroup>
  </Select.Control>
  <Portal>
    <Select.Positioner>
      <Select.Content>
        <Select.List>
          <Select.Item item="React">
            <Select.ItemText>React</Select.ItemText>
            <Select.ItemIndicator />
          </Select.Item>
          <Select.Item item="Vue">
            <Select.ItemText>Vue</Select.ItemText>
            <Select.ItemIndicator />
          </Select.Item>
          <Select.Item item="Solid">
            <Select.ItemText>Solid</Select.ItemText>
            <Select.ItemIndicator />
          </Select.Item>
          <Select.Item item="Svelte">
            <Select.ItemText>Svelte</Select.ItemText>
            <Select.ItemIndicator />
          </Select.Item>
          <Select.Item item="Angular">
            <Select.ItemText>Angular</Select.ItemText>
            <Select.ItemIndicator />
          </Select.Item>
        </Select.List>
      </Select.Content>
    </Select.Positioner>
  </Portal>
</Select.Root>
