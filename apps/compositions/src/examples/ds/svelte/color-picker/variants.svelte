<script lang="ts">
  import { ColorPicker, parseColor } from "@isbatak/svelte-ui/color-picker"
  import { Portal } from "@isbatak/svelte-ui/portal"
  import { HStack, Stack } from "@isbatak/svelte-ui/stack"
</script>

<Stack gap="6" maxW="2xs">
  <ColorPicker.Root defaultValue={parseColor("#eb5e41")} variant="outline">
    <ColorPicker.HiddenInput />
    <ColorPicker.Label>variant outline</ColorPicker.Label>
    <ColorPicker.Control>
      <ColorPicker.Input />
      <ColorPicker.Trigger />
    </ColorPicker.Control>
    <Portal>
      <ColorPicker.Positioner>
        <ColorPicker.Content>
          <ColorPicker.Area />
          <HStack gap="2">
            <ColorPicker.EyeDropper size="xs" />
            <ColorPicker.Sliders />
          </HStack>
        </ColorPicker.Content>
      </ColorPicker.Positioner>
    </Portal>
  </ColorPicker.Root>
  <ColorPicker.Root defaultValue={parseColor("#eb5e41")} variant="subtle">
    <ColorPicker.HiddenInput />
    <ColorPicker.Label>variant subtle</ColorPicker.Label>
    <ColorPicker.Control>
      <ColorPicker.Input />
      <ColorPicker.Trigger />
    </ColorPicker.Control>
    <Portal>
      <ColorPicker.Positioner>
        <ColorPicker.Content>
          <ColorPicker.Area />
          <HStack gap="2">
            <ColorPicker.EyeDropper size="xs" />
            <ColorPicker.Sliders />
          </HStack>
        </ColorPicker.Content>
      </ColorPicker.Positioner>
    </Portal>
  </ColorPicker.Root>
</Stack>
