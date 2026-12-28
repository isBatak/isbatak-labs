<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { ColorPicker } from "./color-picker-parts"

  export type ColorPickerViewProps = ComponentProps<typeof ColorPicker.View> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useColorPickerStyles } from "./color-picker-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: ColorPickerViewProps = $props()
  const styles = useColorPickerStyles()
  const scope = ColorPicker.useContext()!
</script>

{#if scope.api.format === props.format}
  <ColorPicker.View bind:ref {...props} data-slot="view" class={[!unstyled && styles().view, className]} />
{/if}
